import { deflateRawSync } from "node:zlib";
import {
  DAR_ENTRY_UNCOMPRESSED_BYTES_MAX,
  readMainPackageIdOfDar,
} from "../fixtures/damlArchive.js";

interface ZipEntrySpec {
  name: string;
  content: Buffer;
  deflate?: boolean;
  declaredUncompressedSize?: number;
  declaredCompressedSize?: number;
}

/** A zip archive with the given entries; declared sizes override the real ones */
function zipOf(entries: readonly ZipEntrySpec[]): Buffer {
  const localParts: Buffer[] = [];
  const directoryParts: Buffer[] = [];
  let localOffset = 0;
  for (const entry of entries) {
    const name = Buffer.from(entry.name, "utf8");
    const stored = entry.deflate ? deflateRawSync(entry.content) : entry.content;
    const compressedSize = entry.declaredCompressedSize ?? stored.length;
    const uncompressedSize = entry.declaredUncompressedSize ?? entry.content.length;
    const method = entry.deflate ? 8 : 0;

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt32LE(compressedSize, 18);
    localHeader.writeUInt32LE(uncompressedSize, 22);
    localHeader.writeUInt16LE(name.length, 26);

    const directoryHeader = Buffer.alloc(46);
    directoryHeader.writeUInt32LE(0x02014b50, 0);
    directoryHeader.writeUInt16LE(method, 10);
    directoryHeader.writeUInt32LE(compressedSize, 20);
    directoryHeader.writeUInt32LE(uncompressedSize, 24);
    directoryHeader.writeUInt16LE(name.length, 28);
    directoryHeader.writeUInt32LE(localOffset, 42);

    localParts.push(localHeader, name, stored);
    directoryParts.push(directoryHeader, name);
    localOffset += localHeader.length + name.length + stored.length;
  }
  const directory = Buffer.concat(directoryParts);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(localOffset, 16);
  return Buffer.concat([...localParts, directory, end]);
}

const MANIFEST = Buffer.from("Main-Dalf: main.dalf\n", "utf8");

describe("readMainPackageIdOfDar zip bounds", () => {
  it.each<[string, () => Buffer, RegExp]>([
    [
      "a duplicate entry name",
      () =>
        zipOf([
          { name: "META-INF/MANIFEST.MF", content: MANIFEST },
          { name: "META-INF/MANIFEST.MF", content: MANIFEST },
        ]),
      /^The DAR has two zip entries named META-INF\/MANIFEST.MF$/,
    ],
    [
      "entry data that runs past the end of the DAR",
      () =>
        zipOf([
          { name: "META-INF/MANIFEST.MF", content: MANIFEST, declaredCompressedSize: 1 << 20 },
        ]),
      /^Zip entry META-INF\/MANIFEST.MF data runs past the end of the DAR$/,
    ],
    [
      "a central directory that runs past the end of the DAR",
      () => {
        const dar = zipOf([{ name: "META-INF/MANIFEST.MF", content: MANIFEST }]);
        dar.writeUInt32LE(dar.length - 30, dar.length - 6);
        return dar;
      },
      /^Zip central directory entry 0 runs past the end of the DAR$/,
    ],
    [
      "a declared size above the entry bound",
      () =>
        zipOf([
          {
            name: "META-INF/MANIFEST.MF",
            content: MANIFEST,
            deflate: true,
            declaredUncompressedSize: DAR_ENTRY_UNCOMPRESSED_BYTES_MAX + 1,
          },
        ]),
      new RegExp(
        `^Zip entry META-INF/MANIFEST.MF declares ${
          DAR_ENTRY_UNCOMPRESSED_BYTES_MAX + 1
        } bytes; at most ${DAR_ENTRY_UNCOMPRESSED_BYTES_MAX}$`,
      ),
    ],
    [
      "deflated data that inflates past its declared size",
      () =>
        zipOf([
          {
            name: "META-INF/MANIFEST.MF",
            content: Buffer.alloc(4096),
            deflate: true,
            declaredUncompressedSize: 16,
          },
        ]),
      /^Zip entry META-INF\/MANIFEST.MF inflates to more than its declared 16 bytes$/,
    ],
    [
      "stored data whose size differs from the declared size",
      () =>
        zipOf([{ name: "META-INF/MANIFEST.MF", content: MANIFEST, declaredUncompressedSize: 3 }]),
      /^Zip entry META-INF\/MANIFEST.MF is 21 bytes, expected 3$/,
    ],
  ])("refuses %s", (_name, buildDar, pattern) => {
    expect(() => readMainPackageIdOfDar(buildDar())).toThrow(pattern);
  });

  it("reads a well-formed zip as far as its missing Main-Dalf entry", () => {
    const dar = zipOf([{ name: "META-INF/MANIFEST.MF", content: MANIFEST, deflate: true }]);
    expect(() => readMainPackageIdOfDar(dar)).toThrow(
      /^The DAR has no entry main.dalf, its Main-Dalf$/,
    );
  });
});
