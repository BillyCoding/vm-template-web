export interface Zone {
  context: string;
  domain: string;
  path: string;
  health: {
    path: string;
    interval: number;
  };
  manifest?: ZoneManifest;
  status?: 'UNDEFINED' | 'ONLINE' | 'OFFLINE';
  allowed?: boolean;
}

export interface ZoneManifest {
  version: string;
  name: string;
  description: string;
  icon: string;
  primary: string;
  displayPermission?: number;
  buildTime?: Date;
  timestamp?: number;
  features: ZoneManifestFeatures[];
}

type ZoneManifestFeatures = 'logtail' | 'config';
