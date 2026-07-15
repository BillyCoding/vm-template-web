FROM node:20-alpine AS runner
WORKDIR /app/vmix-home/apps/{{PROJECT_NAME}}
ENV NODE_ENV=production
ENV VMIX_HOME=/app/vmix-home

# 1. Copia o standalone para a pasta de trabalho
COPY .next/standalone ./

# 2. Copia os arquivos públicos e estáticos
COPY public ./public
COPY .next/static ./.next/static

# 3. Cria a pasta de logs e a de configuracoes
RUN mkdir -p logs /app/vmix-home/config

EXPOSE 5000
ENV PORT=5000
ENV HOSTNAME="0.0.0.0"

# Valida se o arquivo de configuracao foi montado antes de iniciar o Next.js
CMD ["sh", "-c", "if [ ! -f /app/vmix-home/config/{{PROJECT_NAME}}.conf ]; then echo '[ERRO] Arquivo de configuracao {{PROJECT_NAME}}.conf nao encontrado em /app/vmix-home/config/!'; exit 1; fi && node server.js"]