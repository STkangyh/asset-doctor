/** Options for {@link scan}. */
export interface ScanOptions {
  /** Project root to scan. Default: `process.cwd()`. */
  root?: string;
  /** Static-assets directory name, relative to root. Default: `"public"`. */
  publicDir?: string;
  /** Flag public files larger than this many KB. `null` disables. Default: `null`. */
  maxSizeKb?: number | null;
  /**
   * Extra glob patterns (matched against the public-relative path and the
   * basename) exempted from the orphan check, on top of the built-in
   * conventions (favicon*, robots.txt, sitemap*.xml, *.webmanifest, …).
   */
  exemptOrphans?: string[];
}

/** A reference in source code to a public asset that does not exist. */
export interface MissingRef {
  /** The referenced web path, e.g. `/img/hero.png`. */
  ref: string;
  /** Source file containing the reference, relative to root. */
  file: string;
  /** 1-based line number of the reference. */
  line: number;
}

/** A public asset that no scanned file references. */
export interface OrphanAsset {
  /** Web path of the asset, e.g. `/img/old-banner.png`. */
  path: string;
  sizeBytes: number;
}

/** A public asset exceeding the size budget. */
export interface OversizeAsset {
  path: string;
  sizeBytes: number;
}

/** The result of {@link scan}. */
export interface ScanReport {
  /** Number of files found under the public directory. */
  publicFiles: number;
  /** Number of source/text files whose contents were scanned for references. */
  readableFiles: number;
  /** Number of distinct public assets referenced somewhere. */
  referencedCount: number;
  /** Root-absolute references built with template interpolation — unverifiable. */
  dynamicRefs: number;
  missing: MissingRef[];
  orphans: OrphanAsset[];
  oversize: OversizeAsset[];
  /** Total size of all orphaned assets, in bytes. */
  orphanBytes: number;
}
