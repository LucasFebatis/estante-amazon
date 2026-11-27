# Estante Amazon

Buscador de livros na Amazon Brasil e EUA. Filtra por nota média, total de avaliações e quantidade estimada por estrela. A aba de avaliações mostra os comentários dos cinco primeiros livros da lista atual e permite filtrar pela nota exata.

## Executar localmente

Com Node.js 22 ou superior, rode:

```bash
npm start
```

Abra [http://127.0.0.1:8787](http://127.0.0.1:8787/). O projeto não tem dependências externas de npm.

O buscador abre em modo demonstração. Para consultas reais, entre na [Rainforest API](https://app.rainforestapi.com/login), copie sua chave e informe-a em **Conectar busca ao vivo**. O navegador salva a chave localmente. Para apagá-la, selecione **Remover chave e usar demonstração**. Consultas ao vivo podem consumir créditos da API.

## Enviar ao GitHub

Crie um repositório vazio no GitHub e execute na pasta deste projeto:

```bash
git remote add origin https://github.com/SEU-USUARIO/estante-amazon.git
git push -u origin main
```

## Deploy no Coolify

Configure o domínio da aplicação, inicie com `npm start` e use **Ports Exposes** `8787`. Configure estas variáveis de ambiente de runtime:

| Variável | Valor |
| --- | --- |
| `APP_HOST` | `0.0.0.0` |
| `PORT` | `8787` |
| `APP_ORIGIN` | URL do domínio acessado pelo navegador, por exemplo `https://estante.seudominio.com` |

O proxy precisa alcançar o servidor pela rede do contêiner. A origem configurada permite que as requisições POST da busca ao vivo sejam aceitas pelo servidor.
