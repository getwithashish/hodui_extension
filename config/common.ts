import { Environments } from "@/types/common";

const getEnvironment = (env: Environments) => {
  if (Object.values(Environments).includes(env)) {
    return env;
  }

  console.warn(`Invalid NODE_ENV: ${env}`);
  throw new Error(
    `Invalid NODE_ENV: ${env}. Must be one of: ${Object.values(
      Environments
    ).join(", ")}`
  );
};

const environment = getEnvironment(process.env.NODE_ENV as Environments);

export { environment };
