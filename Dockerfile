FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY skills ./skills
COPY mcp ./mcp
COPY docs ./docs
COPY parts ./parts
COPY index.html learn.html 404.html robots.txt sitemap.xml llms.txt site.webmanifest ./
ENV HOST=0.0.0.0 PORT=8787
USER node
EXPOSE 8787
CMD ["node", "mcp/http.mjs"]
