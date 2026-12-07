export const numericTransformer = {
  to: (value?: number | null): number | null | undefined =>
    value === undefined ? undefined : value,
  from: (value?: string | number | null): number | null =>
    value === undefined || value === null ? null : Number(value),
};

