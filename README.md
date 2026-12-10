# Site de energia solar + painel de edição

Site 100% front-end (HTML, CSS e JS puros), feito para o **GitHub Pages**. Sem build, sem servidor e sem dependências.
O conteúdo (textos, projetos, fotos, FAQ, parâmetros do simulador) fica em `data/content.json` e é editado pelo painel em `/admin/`.

## Estrutura
| Caminho | Função |
|---|---|
| `index.html` | Página principal (estrutura e SEO base) |
| `css/styles.css` | Visual mobile-first |
| `js/main.js` | Renderiza o conteúdo do JSON e liga as interações (portfólio, filtros, modal, formulário) |
| `js/sim.js` | Simulador de economia e gráfico de 25 anos |
| `js/track.js` | Google Analytics 4 / Meta Pixel com consentimento (LGPD) e captura de UTMs |
| `data/content.json` | **Todo o conteúdo editável** |
| `admin/` | Painel de edição (login com token do GitHub, pré-visualização, publicação, histórico) |
| `assets/img/` | Fotos originais otimizadas (.webp) |
| `assets/uploads/` | Fotos enviadas pelo painel |
| `politica-de-privacidade.html` | Modelo de política (revisar com jurídico) |
| `404.html`, `robots.txt`, `sitemap.xml`, `.nojekyll` | Itens de publicação |

## Publicar no GitHub Pages
1. Crie um repositório e envie o conteúdo desta pasta para a branch `main`.
2. Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`.
3. (Opcional) Configure o domínio próprio na mesma tela e aponte o DNS.
4. Troque `www.seudominio.com.br` em `robots.txt` e `sitemap.xml` pelo domínio real.

## Painel de edição (`/admin/`)
Abra `https://SEU-SITE/admin/`, informe `usuario/repositorio`, a branch e o **token** do GitHub (passo a passo em `admin/ajuda.html`).
- Edita empresa, textos do topo, números, projetos (com envio de fotos), etapas, benefícios, depoimentos, FAQ, parâmetros do simulador e SEO/medição.
- **Pré-visualizar** mostra o site com as alterações antes de publicar (celular, tablet e computador).
- **Publicar** envia as fotos e atualiza o `content.json` direto no GitHub. O Pages leva de 1 a 2 minutos para exibir.
- **Histórico** permite voltar a versões anteriores; há backup/importação em JSON.

Segurança: o token é a "senha" do painel. Use um token *fine-grained* restrito a este repositório (Contents: Read and write) com validade definida. Por padrão ele fica só na sessão do navegador.

## Antes de entregar ao cliente (tudo é exemplo)
- Nome da empresa, contatos, CNPJ/CREA, números, depoimentos, projetos e cidades.
- **Simulador:** calibrar tarifa, preço por kWp, HSP por região, reajuste e perdas com dados reais da empresa. As estimativas dependem disso.
- Textos legais (Lei 14.300, garantias, "até 90%") e a política de privacidade: validar com o jurídico.
- Fotos: as fornecidas têm baixa resolução (~680 px). Trocar por fotos próprias em alta (2400 px de largura no hero). A foto do pôr do sol tem marca d'água "Unsplash+": substituir por imagem licenciada.
- Medição: informar o ID do GA4 e/ou Meta Pixel no painel (aba SEO e medição). Eles só carregam após o "Aceitar" do banner.
- `og:image` e `canonical`: usar o endereço completo do domínio.

## Abrir localmente
Duplo clique no `index.html` funciona: o navegador bloqueia a leitura do `data/content.json` em `file://`, então o site usa a cópia embutida em `js/fallback.js` (e mostra um aviso de prévia local). O recomendado é testar com um servidor local (`python3 -m http.server` na pasta) ou já hospedado.
Se você editar `data/content.json` à mão, rode `python3 tools/sync-fallback.py` para atualizar a cópia. O painel `/admin/` edita só o JSON (o fallback é usado apenas offline).

## Limitações conhecidas
- O conteúdo é montado por JavaScript a partir do JSON (o Google executa JS, mas um site pré-renderizado indexa mais rápido).
- O painel não tem múltiplos usuários: quem tem o token edita.
- Sem backend, o formulário envia o contato pelo WhatsApp (não guarda leads). Para guardar leads, integrar um serviço de formulários.
