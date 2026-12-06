# emsouza.github.io

Site pessoal e site de atualização (p2) dos plugins **WildFly Tools** e
**Path Tools** para Eclipse, publicado com GitHub Pages.

- Site: <https://emsouza.github.io/>
- Update site do Path Tools: <https://emsouza.github.io/updates/pathtools/>
- Update site do WildFly Tools (único, compatível com Eclipse 2026-09+):
  <https://emsouza.github.io/updates/wildfly-tools/>

## Como funciona

O repositório contém apenas o site estático (HTML, CSS e JavaScript, sem etapa
de build). O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)
faz três coisas a cada publicação:

1. Resolve a revisão atual dos repositórios
   [`emsouza/pathtools`](https://github.com/emsouza/pathtools) e
   [`emsouza/wildfly-tools`](https://github.com/emsouza/wildfly-tools).
2. Compila os plugins com Maven/Tycho: o Path Tools uma vez e o WildFly Tools
   uma vez, contra o Eclipse 2026-09 (baseline) com JDK 21, em jobs paralelos.
3. Copia os repositórios p2 para `_site/updates/pathtools/` e
   `_site/updates/wildfly-tools/` e publica `_site/` no GitHub Pages.

As builds ficam em cache pela revisão do código do plugin. Uma alteração no site
não recompila os plugins nem altera as versões publicadas; uma build nova só
aparece quando o repositório do plugin muda (ou quando o cache é descartado). O
WildFly Tools publica **um único update site**, compilado contra a release mais
antiga suportada (2026-09), que também roda nas releases mais novas.

O workflow roda em pushes para `main`, em execuções manuais e semanalmente
(segunda-feira, 06:00 UTC). Não é necessário nenhum token pessoal: o deploy usa
o `GITHUB_TOKEN` do próprio repositório.

## Primeira publicação

O repositório remoto precisa se chamar exatamente `emsouza.github.io` para o
GitHub Pages usar a URL raiz.

1. Crie o repositório `emsouza/emsouza.github.io` no GitHub (pode ser público e
   vazio, sem README).
2. Envie este projeto:

   ```bash
   git remote add origin git@github.com:emsouza/emsouza.github.io.git
   git add .
   git commit -m "site e update sites dos plugins"
   git push -u origin main
   ```

3. No GitHub, abra **Settings › Pages** e, em **Build and deployment › Source**,
   selecione **GitHub Actions**.
4. Abra a aba **Actions** e acompanhe o workflow **Publicar site e update
   sites**. A primeira execução compila os dois plugins uma vez cada e pode
   levar vários minutos.
5. Quando o deploy terminar, acesse <https://emsouza.github.io/>.

Se o GitHub Pages ainda não estiver habilitado, o passo
**Configurar GitHub Pages** do workflow falha; habilite a fonte
**GitHub Actions** e execute o workflow novamente.

## Estrutura

```
.
├── index.html                     # página inicial
├── plugins/
│   ├── index.html                 # lista de plugins
│   ├── pathtools/index.html       # página do Path Tools
│   └── wildfly-tools/index.html   # página do WildFly Tools
├── blog/index.html                # índice do blog (sem posts por enquanto)
├── assets/
│   ├── style.css
│   ├── app.js                     # tema, botões de copiar e manifesto
│   └── favicon.svg
├── 404.html
├── .nojekyll
└── .github/workflows/deploy.yml
```

O diretório `_site/` e os diretórios `updates/` são gerados pelo workflow e não
devem ser commitados. O deploy monta `_site/updates/pathtools/` e
`_site/updates/wildfly-tools/`.

## Desenvolvimento local

Como o site usa caminhos absolutos (`/assets/...`), sirva a raiz por HTTP:

```bash
python3 -m http.server 8000
```

Depois abra <http://localhost:8000>. Sem o manifesto
`/updates/manifest.json`, os blocos de versão e data ficam ocultos — é o
comportamento esperado em pré-visualização local.

## Adicionar um post no blog

1. Crie uma pasta com o slug do post, por exemplo `blog/meu-post/`.
2. Copie a estrutura de `blog/index.html` para `blog/meu-post/index.html` e
   ajuste o título, a descrição e o conteúdo.
3. Adicione o post à lista em `blog/index.html` (a classe `.post-list` e
   `.post-card` já estão prontas no CSS).
4. Faça commit e push: o GitHub Pages publica automaticamente.

## Atualizar os plugins publicados

- **Nova versão do plugin:** faça o push no repositório do plugin. O próximo
  deploy do site detecta a revisão nova, compila o plugin e publica o update
  site correspondente. No WildFly Tools, a build baseline (2026-09) é
  recompilada.
- **Republicar sem mudança de código:** execute o workflow manualmente
  (**Actions › Publicar site e update sites › Run workflow**). O cache evita
  recompilar; para forçar builds novas, altere `PLUGIN_CACHE_VERSION` em
  `.github/workflows/deploy.yml` (`v2` → `v3`).
- **Mudança apenas no site:** faça o push. O deploy restaura as builds do cache
  e publica o site novo rapidamente.

## Personalização

- Nome, textos e links: edite os arquivos HTML. O nome exibido é `emsouza`.
- Cores e tipografia: variáveis CSS no topo de `assets/style.css`.
- Tema claro/escuro: detectado pelo sistema e alternável no botão do cabeçalho.
- Para usar um domínio próprio, adicione um arquivo `CNAME` e configure o DNS.

## WildFly Tools e as releases do Eclipse

O `wildfly-tools` tem perfis Maven que trocam o target platform:

```bash
mvn clean install                            # 2026-09 (4.41) — JDK 21 (baseline)
mvn clean install -Peclipse-2026-09          # idem, explícito
mvn clean install -Peclipse-2026-12          # 2026-12 (4.42) — JDK 25 (validação)
```

O mesmo código-fonte serve para todas as releases. O site publica **um único
update site**, gerado a partir da build contra o Eclipse 2026-09:

- `/updates/wildfly-tools/` — build contra o Eclipse 2026-09 (4.41), JDK 21.

Como a build é compilada contra a API mais antiga suportada, ela também roda nas
releases mais novas do Eclipse (2026-12+). A build contra 2026-12 não é
publicada: ela existe apenas no CI do `wildfly-tools` para detectar quebras de
API e de dependências cedo. O manifesto `/updates/manifest.json` expõe a versão
publicada no campo `wildflyTools`.

Para subir a release mínima:

1. Criar o perfil `eclipse-<release>` e o target platform correspondente no
   repositório do plugin.
2. Ajustar o passo de build do job `wildfly` para a release baseline.
3. Ajustar o JDK se a nova baseline exigir uma versão diferente.
4. Atualizar o texto de compatibilidade em `plugins/wildfly-tools/index.html`.

## Solução de problemas

- **Página 404 depois do deploy:** confirme que a origem do Pages está em
  **GitHub Actions** e que o workflow terminou com sucesso.
- **Eclipse não encontra o update site:** verifique se
  `https://emsouza.github.io/updates/pathtools/content.jar` e
  `https://emsouza.github.io/updates/wildfly-tools/content.jar` respondem. O
  `index.html` de redirecionamento na raiz do repositório p2 não interfere no p2.
- **Atualização não aparece:** confira em **Help › About Eclipse IDE ›
  Installation Details** a versão instalada e use **Help › Check for Updates**.
  Cada build publicada tem um qualificador de versão novo.
- **Build do WildFly Tools demorada ou falhando:** o workflow executa
  `mvn -B -ntp clean install -Peclipse-2026-09` no repositório do plugin com
  JDK 21. Verifique os logs do job `wildfly` na aba **Actions**.
  O workflow fixa o Maven 3.9.9 porque o Tycho 5.0.3 usado pelo WildFly Tools
  falha com o Maven 3.10.0 pré-instalado no runner (erro
  `Invalid Collect Request`). Ao atualizar o Tycho do plugin, a fixação pode ser
  removida.
- **Cache de build antigo:** o cache é imutável por revisão. Se precisar
  reconstruir a mesma revisão, incremente `PLUGIN_CACHE_VERSION`.
