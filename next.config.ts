import path from 'path';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  serverExternalPackages: ['mariadb', '@prisma/adapter-mariadb', '@prisma/client'],
  images: {
    unoptimized: true,
    deviceSizes: [320, 420, 768, 1024, 1200],
    imageSizes: [320, 420, 768, 1024, 1200],
  },
  // agentRules e agentUpgrade: impedem o next dev de recriar um AGENTS.md na raiz do projeto
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // O padrão é 1MB; a foto de perfil aceita até 5MB, mais o overhead do formulário
    serverActions: { bodySizeLimit: '6mb' },
  },
  output: 'standalone',
  // Pastas do Windows montadas no container não emitem eventos de arquivo; o hot reload precisa de polling
  ...(process.env.WATCH_POLL_INTERVAL_MS && {
    watchOptions: { pollIntervalMs: Number(process.env.WATCH_POLL_INTERVAL_MS) },
  }),
  sassOptions: {
    includePaths: [path.join(__dirname, 'src')],
    additionalData: `@use "${path.join(__dirname, 'src/app/variables')}" as *; @use "${path.join(__dirname, 'src/styles/mixins')}" as *;`,
  },
};

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

export default withNextIntl(nextConfig);
