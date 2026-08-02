export interface FeatureFlag {
  key: string;
  name: string;
  description: string;
  enabled: boolean;
  defaultValue: boolean;
  requiresData?: string[];
  dependsOn?: string[];
}
