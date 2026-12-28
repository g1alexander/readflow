const optional = (name: string): string | undefined => process.env[name]?.trim() || undefined;

const required = (name: string): string => {
  const value = optional(name);
  if (!value) {
    throw new Error(`Missing environment variable ${name} (see infrastructure/.env.example)`);
  }
  return value;
};

export const config = {
  get region() {
    return optional('READFLOW_REGION') ?? 'us-east-1';
  },
  get prefix() {
    return optional('READFLOW_PREFIX') ?? 'readflow';
  },
  get domain() {
    return required('READFLOW_DOMAIN');
  },
  get subdomain() {
    return optional('READFLOW_SUBDOMAIN') ?? 'readflow';
  },
  get appHost() {
    return `${this.subdomain}.${this.domain}`;
  },
  get appUrl() {
    return `https://${this.appHost}`;
  },
  get corsOrigins() {
    return [this.appUrl];
  },
  get github() {
    const repo = optional('READFLOW_GITHUB_REPO') ?? optional('GITHUB_REPOSITORY');
    const [owner, repository, ...rest] = repo?.split('/') ?? [];
    if (!owner || !repository || rest.length > 0) {
      throw new Error('READFLOW_GITHUB_REPO must be "owner/repo" (see infrastructure/.env.example)');
    }
    return {
      owner,
      repository,
      tokenParameterName: optional('READFLOW_GITHUB_TOKEN_PARAM') ?? `/${this.prefix}/github-token`,
    };
  },
  frontend: {
    appRoot: 'frontend',
    branch: 'main',
    nodeVersion: '24',
    pnpmVersion: '11.22.0',
  },
};

export const resourceName = (service: string) => `${config.prefix}-${service}`;
