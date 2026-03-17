const requiredEnvKeys = ["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY"] as const;

export const getMissingEnvKeys = () =>
  requiredEnvKeys.filter((key) => {
    const value = import.meta.env[key];
    return typeof value !== "string" || value.trim().length === 0;
  });

export const hasRequiredEnv = () => getMissingEnvKeys().length === 0;
