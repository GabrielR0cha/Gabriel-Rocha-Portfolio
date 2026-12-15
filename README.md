# Portfólio — Gabriel Rocha

Site estático em **Astro**, conteúdo em Markdown/JSON editável pelo painel **Sveltia CMS** (`/admin`) e deploy no **GitHub Pages** via GitHub Actions.

- Site: <https://gabrielr0cha.github.io/Gabriel-Rocha-Portfolio/>
- Painel: <https://gabrielr0cha.github.io/Gabriel-Rocha-Portfolio/admin/>

## Rodar localmente

Requer Node 24 (há um `.nvmrc`: rode `nvm use` na pasta do projeto).

```bash
npm ci            # instala as dependências (nunca use sudo)
npm run dev       # http://localhost:4321/Gabriel-Rocha-Portfolio/
npm run build     # checagem de tipos + build estático em dist/
npm run preview   # serve o dist/
```

## Onde fica cada coisa

| O quê | Onde |
|---|---|
| Projetos | `src/content/projetos/*.md` |
| Além do trabalho | `src/content/alem/*.md` |
| Trajetória | `src/data/trajetoria.json` |
| Imagens enviadas | `src/assets/uploads/` (o Astro gera WebP/AVIF) |
| Stacks do cartão do GitHub | `src/lib/stack.ts` |
| Contato, menu | `src/lib/site.ts` |
| Currículo (PDF) | `public/utils/` |
| Campos das coleções | `src/content.config.ts` e `public/admin/config.yml` (mantenha os dois iguais) |

Textos começando com `TODO` aparecem destacados no site de propósito: são pendências de conteúdo.

## Painel `/admin`

Cada **Salvar** no painel vira um commit na branch `main`; o GitHub Actions reconstrói o site em ~1–2 minutos.

### 1. Gerar o token (uma vez)

1. No GitHub: **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
   (atalho: <https://github.com/settings/personal-access-tokens/new>).
2. **Token name**: `portfolio-cms`. **Expiration**: o que preferir (ex.: 90 dias; depois é só gerar outro).
3. **Repository access → Only select repositories →** `GabrielR0cha/Gabriel-Rocha-Portfolio`.
4. **Permissions → Repository permissions → Contents: Read and write**. (Metadata: Read-only entra sozinho.) Nada mais.
5. **Generate token** e copie o valor (`github_pat_…`). Ele só aparece uma vez.

O token dá acesso de escrita a este repositório: não compartilhe e guarde num gerenciador de senhas.

### 2. Entrar

1. Abra o painel (link acima).
2. Escolha **Entrar Usando Token de Acesso** (*Sign In Using Access Token*), cole o token e confirme.

### 3. Cadastrar um item

1. No menu à esquerda, escolha **Projetos** ou **Além do trabalho** e clique em **Novo** (*New*).
2. Preencha os campos. Os obrigatórios: título, resumo e ano (projetos) ou tipo e data (além do trabalho).
3. **Capa / Galeria**: arraste a imagem; ela é enviada para `src/assets/uploads/`. Preencha a **descrição** (acessibilidade).
4. **Destaque**:
   - Projetos: a Home mostra até 3 com *Destaque na Home*, pela *Ordem* (menor primeiro).
   - Além do trabalho: o item com *Destaque* vira o card grande verde; a Home mostra também os 3 mais recentes.
5. **Rascunho** ligado = não aparece no site.
6. Clique em **Salvar**. Em 1–2 minutos o item está no ar (acompanhe na aba **Actions** do GitHub).

A **Trajetória** é um arquivo só: abra *Trajetória*, edite ou adicione um *Rolo* (REC no formato `MM.AAAA`, ex.: `05.2026`) e salve.

### Testar sem publicar (modo local)

No Chrome ou Edge, com `npm run dev` rodando, abra `http://localhost:4321/Gabriel-Rocha-Portfolio/admin/index.html`, escolha **Trabalhar com Repositório Local** e selecione a pasta do projeto. As alterações vão direto para os arquivos (sem commit); o `npm run dev` mostra o resultado na hora.

## Deploy

`.github/workflows/deploy.yml` roda o build oficial do Astro e publica no GitHub Pages a cada push na `main`.
Pré-requisito (uma vez): **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Créditos

Ícones das stacks: [Devicon](https://devicon.dev/) (MIT, `public/icons/stack/LICENSE-devicon.txt`).
