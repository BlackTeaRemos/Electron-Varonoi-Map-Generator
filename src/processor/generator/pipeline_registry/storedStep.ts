export interface StoredPipelineStep {
    id: string; // registry id
    params: any; // plain serializable params
    enabled?: boolean; // optional toggle
    version?: number; // stored version for potential migration
    name?: string; // user-custom label
}
