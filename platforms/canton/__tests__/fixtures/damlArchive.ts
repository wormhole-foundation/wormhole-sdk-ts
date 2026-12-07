// Reads the main package id of a DAR: the zip entry that META-INF/MANIFEST.MF names as Main-Dalf,
// decoded as a daml_lf Archive whose hash is the package id.
import { createHash } from "node:crypto";
import { inflateRawSync } from "node:zlib";

const ZIP_END_OF_CENTRAL_DIRECTORY_SIGNATURE = 0x06054b50;
const ZIP_CENTRAL_DIRECTORY_ENTRY_SIGNATURE = 0x02014b50;
const ZIP_LOCAL_FILE_HEADER_SIGNATURE = 0x04034b50;
const ZIP_END_OF_CENTRAL_DIRECTORY_LENGTH = 22;
const ZIP_COMMENT_MAX_LENGTH = 0xffff;
const ZIP_ENTRIES_MAX = 1024;
export const DAR_ENTRY_UNCOMPRESSED_BYTES_MAX = 16 * 1024 * 1024;
const DAR_UNCOMPRESSED_BYTES_MAX = 64 * 1024 * 1024;
const ZIP_METHOD_STORED = 0;
const ZIP_METHOD_DEFLATE = 8;
const MANIFEST_PATH = "META-INF/MANIFEST.MF";
const MANIFEST_LINES_MAX = 4096;
const PROTOBUF_FIELDS_MAX = 16;
const PROTOBUF_VARINT_BYTES_MAX = 10;
const ARCHIVE_FIELD_HASH_FUNCTION = 1;
const ARCHIVE_FIELD_PAYLOAD = 3;
const ARCHIVE_FIELD_HASH = 4;
const ARCHIVE_HASH_FUNCTION_SHA256 = 0n;
const PACKAGE_ID_PATTERN = /^[0-9a-f]{64}$/;

function findEndOfCentralDirectory(dar: Buffer): number {
  const lowestOffset = Math.max(
    0,
    dar.length - ZIP_END_OF_CENTRAL_DIRECTORY_LENGTH - ZIP_COMMENT_MAX_LENGTH,
  );
  for (
    let offset = dar.length - ZIP_END_OF_CENTRAL_DIRECTORY_LENGTH;
    offset >= lowestOffset;
    offset--
  )
    if (dar.readUInt32LE(offset) === ZIP_END_OF_CENTRAL_DIRECTORY_SIGNATURE) return offset;
  throw new Error("The DAR has no zip end-of-central-directory record");
}

function checkWithinDar(dar: Buffer, regionEnd: number, regionName: string): void {
  if (regionEnd > dar.length) throw new Error(`${regionName} runs past the end of the DAR`);
}

function inflateEntry(name: string, compressed: Buffer, uncompressedSize: number): Buffer {
  try {
    return inflateRawSync(compressed, { maxOutputLength: Math.max(1, uncompressedSize) });
  } catch (error) {
    if ((error as { code?: string }).code === "ERR_BUFFER_TOO_LARGE")
      throw new Error(
        `Zip entry ${name} inflates to more than its declared ${uncompressedSize} bytes`,
      );
    throw error;
  }
}

function readZipEntries(dar: Buffer): Map<string, Buffer> {
  const endOffset = findEndOfCentralDirectory(dar);
  const entryCount = dar.readUInt16LE(endOffset + 10);
  if (entryCount > ZIP_ENTRIES_MAX)
    throw new Error(`The DAR has ${entryCount} entries; at most ${ZIP_ENTRIES_MAX} are read`);
  const entries = new Map<string, Buffer>();
  let uncompressedBytesTotal = 0;
  let directoryOffset = dar.readUInt32LE(endOffset + 16);
  for (let index = 0; index < entryCount; index++) {
    checkWithinDar(dar, directoryOffset + 46, `Zip central directory entry ${index}`);
    if (dar.readUInt32LE(directoryOffset) !== ZIP_CENTRAL_DIRECTORY_ENTRY_SIGNATURE)
      throw new Error(`Zip central directory entry ${index} has a wrong signature`);
    const method = dar.readUInt16LE(directoryOffset + 10);
    const compressedSize = dar.readUInt32LE(directoryOffset + 20);
    const uncompressedSize = dar.readUInt32LE(directoryOffset + 24);
    const nameLength = dar.readUInt16LE(directoryOffset + 28);
    const extraLength = dar.readUInt16LE(directoryOffset + 30);
    const commentLength = dar.readUInt16LE(directoryOffset + 32);
    const localHeaderOffset = dar.readUInt32LE(directoryOffset + 42);
    checkWithinDar(dar, directoryOffset + 46 + nameLength, `Zip central directory entry ${index}`);
    const name = dar.toString("utf8", directoryOffset + 46, directoryOffset + 46 + nameLength);
    directoryOffset += 46 + nameLength + extraLength + commentLength;

    if (entries.has(name)) throw new Error(`The DAR has two zip entries named ${name}`);
    if (uncompressedSize > DAR_ENTRY_UNCOMPRESSED_BYTES_MAX)
      throw new Error(
        `Zip entry ${name} declares ${uncompressedSize} bytes; at most ${DAR_ENTRY_UNCOMPRESSED_BYTES_MAX}`,
      );
    uncompressedBytesTotal += uncompressedSize;
    if (uncompressedBytesTotal > DAR_UNCOMPRESSED_BYTES_MAX)
      throw new Error(`The DAR declares more than ${DAR_UNCOMPRESSED_BYTES_MAX} bytes in total`);

    checkWithinDar(dar, localHeaderOffset + 30, `Zip entry ${name} local header`);
    if (dar.readUInt32LE(localHeaderOffset) !== ZIP_LOCAL_FILE_HEADER_SIGNATURE)
      throw new Error(`Zip entry ${name} has a wrong local header signature`);
    const dataOffset =
      localHeaderOffset +
      30 +
      dar.readUInt16LE(localHeaderOffset + 26) +
      dar.readUInt16LE(localHeaderOffset + 28);
    checkWithinDar(dar, dataOffset + compressedSize, `Zip entry ${name} data`);
    const compressed = dar.subarray(dataOffset, dataOffset + compressedSize);
    let content: Buffer;
    if (method === ZIP_METHOD_STORED) content = compressed;
    else if (method === ZIP_METHOD_DEFLATE)
      content = inflateEntry(name, compressed, uncompressedSize);
    else throw new Error(`Zip entry ${name} has unsupported compression method ${method}`);
    if (content.length !== uncompressedSize)
      throw new Error(`Zip entry ${name} is ${content.length} bytes, expected ${uncompressedSize}`);
    entries.set(name, content);
  }
  return entries;
}

/** The Main-Dalf attribute; continuation lines start with one space (JAR manifest format) */
function readMainDalfPath(manifest: string): string {
  const lines = manifest.split(/\r?\n/);
  if (lines.length > MANIFEST_LINES_MAX)
    throw new Error(`The DAR manifest has ${lines.length} lines; at most ${MANIFEST_LINES_MAX}`);
  const attributes: string[] = [];
  for (const line of lines) {
    if (line.startsWith(" ") && attributes.length > 0)
      attributes[attributes.length - 1] += line.slice(1);
    else attributes.push(line);
  }
  const mainDalfLines = attributes.filter((attribute) => attribute.startsWith("Main-Dalf: "));
  if (mainDalfLines.length !== 1)
    throw new Error(
      `The DAR manifest has ${mainDalfLines.length} Main-Dalf attributes; expected one`,
    );
  return mainDalfLines[0]!.slice("Main-Dalf: ".length);
}

function readVarint(bytes: Buffer, offset: number): { varint: bigint; nextOffset: number } {
  let varint = 0n;
  for (let index = 0; index < PROTOBUF_VARINT_BYTES_MAX; index++) {
    const byte = bytes[offset + index];
    if (byte === undefined) throw new Error("A protobuf varint runs past the end of the dalf");
    varint |= BigInt(byte & 0x7f) << BigInt(7 * index);
    if ((byte & 0x80) === 0) return { varint, nextOffset: offset + index + 1 };
  }
  throw new Error(`A protobuf varint is longer than ${PROTOBUF_VARINT_BYTES_MAX} bytes`);
}

/** The package id of a dalf (daml_lf.proto Archive), after checking sha256(payload) == hash */
function readArchivePackageId(dalf: Buffer): string {
  let hashFunction = ARCHIVE_HASH_FUNCTION_SHA256;
  let payload: Buffer | undefined;
  let hash: string | undefined;
  let offset = 0;
  for (let fieldIndex = 0; offset < dalf.length; fieldIndex++) {
    if (fieldIndex >= PROTOBUF_FIELDS_MAX)
      throw new Error(`The Archive has more than ${PROTOBUF_FIELDS_MAX} fields`);
    const tag = readVarint(dalf, offset);
    const fieldNumber = Number(tag.varint >> 3n);
    const wireType = Number(tag.varint & 7n);
    offset = tag.nextOffset;
    if (wireType === 0) {
      const scalar = readVarint(dalf, offset);
      offset = scalar.nextOffset;
      if (fieldNumber === ARCHIVE_FIELD_HASH_FUNCTION) hashFunction = scalar.varint;
    } else if (wireType === 2) {
      const length = readVarint(dalf, offset);
      const end = length.nextOffset + Number(length.varint);
      if (end > dalf.length) throw new Error(`Archive field ${fieldNumber} runs past the dalf`);
      const field = dalf.subarray(length.nextOffset, end);
      offset = end;
      if (fieldNumber === ARCHIVE_FIELD_PAYLOAD) payload = field;
      if (fieldNumber === ARCHIVE_FIELD_HASH) hash = field.toString("utf8");
    } else throw new Error(`Archive field ${fieldNumber} has unexpected wire type ${wireType}`);
  }
  if (hashFunction !== ARCHIVE_HASH_FUNCTION_SHA256)
    throw new Error(`The Archive hash function is ${hashFunction}, expected SHA256 (0)`);
  if (payload === undefined) throw new Error("The Archive has no payload");
  if (hash === undefined) throw new Error("The Archive has no hash");
  if (!PACKAGE_ID_PATTERN.test(hash)) throw new Error(`The Archive hash ${hash} is not 64 hex`);
  const payloadDigest = createHash("sha256").update(payload).digest("hex");
  if (payloadDigest !== hash)
    throw new Error(`The Archive hash is ${hash}, but sha256 of its payload is ${payloadDigest}`);
  return hash;
}

/** The package id of the main package of a DAR */
export function readMainPackageIdOfDar(dar: Buffer): string {
  const entries = readZipEntries(dar);
  const manifest = entries.get(MANIFEST_PATH);
  if (!manifest) throw new Error(`The DAR has no ${MANIFEST_PATH}`);
  const mainDalfPath = readMainDalfPath(manifest.toString("utf8"));
  const mainDalf = entries.get(mainDalfPath);
  if (!mainDalf) throw new Error(`The DAR has no entry ${mainDalfPath}, its Main-Dalf`);
  const packageId = readArchivePackageId(mainDalf);
  if (!mainDalfPath.endsWith(`-${packageId}.dalf`))
    throw new Error(
      `The Main-Dalf path ${mainDalfPath} does not end with its package id ${packageId}`,
    );
  return packageId;
}
