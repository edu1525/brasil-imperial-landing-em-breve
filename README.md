# Construtora Brasil Imperial: site

Site institucional publicado pelo GitHub Pages em https://construtorabrasilimperial.com.br (arquivo `CNAME`).

## Estrutura

- `index.html`: página inicial (herói, manifesto, imóveis, acabamento, tecnologia, a construtora, contato).
- `casa-gramados.html` e `apartamento-botanico.html`: páginas dos imóveis.
- `assets/css/site.css` e `assets/js/site.js`: visual e animações, sem bibliotecas.
- `assets/brand/`: logo dourado (`logo-ouro.svg`), favicon, ícones e o grafismo de linhas a 30° (`grafismo.svg`). A fonte da verdade da marca é `Projetos/Brasil Imperial/Marca/` (GUIA-DA-MARCA.md, logos e tokens).

## Identidade

- Bordô Imperial `#5E1016` e Ouro Imperial `#D4AF61`; capa, faixas e rodapé em bordô ou bordô-noite, corpo em marfim `#F8F4EE`.
- Ouro nunca em texto ou linha fina sobre fundo claro: no claro, texto dourado usa `--gold-text` (#7A5A1E) e linhas usam `--gold-old` (#9C7631).
- Classe `grafismo` põe as linhas douradas a 30° no fundo de uma seção bordô.
- `assets/img/gramados/`: fotos otimizadas (WebP, versão de 640 px para o celular). Os originais ficam em `images/gramados/`.
- `assets/img/og/`: imagens de compartilhamento 1200×630 (WhatsApp, Instagram, Facebook, LinkedIn), uma por página. Ao trocar uma, mude também o nome do arquivo: as redes guardam a imagem antiga pelo endereço.
- `tools/versionar.py`: depois de mexer no CSS ou no JS, rode `python3 tools/versionar.py`. Ele carimba `?v=<hash>` nos links das páginas, para o navegador não misturar HTML novo com CSS/JS antigo do cache.

## Animações

- Revelar ao rolar: atributo `data-reveal` (`fade`, `scale`) e títulos palavra por palavra com `data-split`.
- Seções fixas que reagem à rolagem: `data-pin` (o JS escreve `--p` de 0 a 1 e o CSS anima).
- Parallax: `data-par` com a velocidade.
- Quem prefere menos movimento (`prefers-reduced-motion`) vê tudo parado.

## SEO

- Endereço oficial: `https://www.construtorabrasilimperial.com.br/` (o domínio sem www redireciona para ele). Canonical, `og:url`, sitemap e dados estruturados usam sempre o www.
- Cada página tem título e descrição próprios, tags Open Graph e Twitter completas e dados estruturados (empresa e site na inicial; imóvel e trilha de navegação nas páginas das obras).
- `sitemap.xml` lista as páginas e as fotos principais; `robots.txt` aponta para ele e deixa de fora `images/` (originais).
- Ícones: `favicon.ico`, `assets/brand/favicon.svg`, `favicon-48.png`, `apple-touch-icon.png` e `site.webmanifest` (símbolo dourado sobre bordô). O logo em PNG (`logo-512.png`) é o que o Google usa no perfil da empresa.

## Contato

WhatsApp +55 16 99210-4013 · contato@construtorabrasilimperial.com.br · Franca-SP
