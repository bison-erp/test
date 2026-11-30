# Brief de traduction chinoise (zh-Hans) — acropolis-real-estate.com

Langue cible : **chinois simplifié**, registre professionnel et soutenu, adapté à des investisseurs
fortunés (Chine continentale, Singapour, diaspora). Traduction naturelle, pas mot à mot : le texte
doit se lire comme s'il avait été écrit en chinois par un conseiller en patrimoine.

Source : la version **anglaise** (`.en.md`), avec la version française (`.fr.md`) en contexte.
Le sens, les chiffres, la structure (titres, tableaux, listes, FAQ, liens) restent **identiques**.
**Aucune phrase ne doit être omise** et aucune information ajoutée.

## Fichiers

- Pages : `client/src/content/pages/<clé>.zh.md`
- Articles : `client/src/content/blog/<id>.zh.md`
- Le format est celui de `docs/brief-redaction.md` (en-tête + Markdown).

### En-tête (frontmatter)
- À **traduire** : title, description, h1, eyebrow, intro, breadcrumb, linkTitle, imageAlt,
  ctaTitle, ctaText, excerpt, category, coverAlt.
- `coverCredit` : « Photo : Pexels » devient « 图片来源：Pexels » (garder le nom du photographe).
- À **recopier sans changement** : slug, date, updated, pillar, cover, image, related, noindex.
  Pour un article, le `slug` chinois = **le slug de la version anglaise**.
- title : 20 à 35 caractères chinois, mot-clé chinois au début, « | Acropolis » à la fin si la place le permet.
- description : 60 à 90 caractères chinois.
- Une valeur tient sur une seule ligne, sans guillemets.

### Corps
- Même syntaxe : `##`, `###`, listes, tableaux, `> citation`, `**gras**`, blocs `:::faq … :::`.
- Liens : `[ancre chinoise](/chemin "title chinois")`. Les chemins de pages s'écrivent en
  **version anglaise** (`/real-estate-paris`) : le site ajoute `/zh` automatiquement.
  Liens vers un article du blog : `/zh/blog/<slug-anglais>` (et **jamais** `/fr/...` ni `/blog/...`).
  Chaque lien garde un title (traduit).
- Ponctuation chinoise pleine chasse (，。：；？！「」 ou “”) ; chiffres arabes ; montants « 80万欧元 »
  ou « 800,000欧元 » (choisir 万 de façon cohérente), pourcentages « 3.09% ».
- Ne jamais écrire d'adresse e-mail.

## Glossaire imposé

| Français / anglais | Chinois |
|---|---|
| Acropolis Real Estate, Acropolis Group | inchangé (en lettres latines) |
| Nicolas Milonas | Nicolas Milonas（尼古拉斯·米洛纳斯） à la 1re mention, puis Nicolas Milonas |
| chasseur immobilier / buyer's agent / property finder | 买方代理（购房顾问） puis 买方代理 |
| agence immobilière | 房产中介 / 房地产经纪公司 |
| immobilier de prestige / luxury real estate | 高端房产 / 豪宅 |
| off-market | 非公开房源（off-market） à la 1re mention, puis 非公开房源 |
| Golden Visa Grèce | 希腊黄金签证 |
| permis de séjour | 居留许可 |
| notaire | 公证人 |
| droits de mutation / transfer tax | 房产转让税 |
| hôtel particulier | 私人宅邸（hôtel particulier） |
| appartement haussmannien | 奥斯曼风格公寓 |
| Paris, Île-de-France | 巴黎，法兰西岛大区 |
| arrondissement (8e) | 巴黎第8区 |
| Triangle d'Or | 金三角区 |
| Côte d'Azur / French Riviera | 蔚蓝海岸（法国里维埃拉） |
| Cannes, Nice, Saint-Tropez, Monaco | 戛纳、尼斯、圣特罗佩、摩纳哥 |
| Saint-Jean-Cap-Ferrat, Cap d'Antibes | 圣让-卡普费拉、昂蒂布角 |
| Luxembourg | 卢森堡 |
| Grèce, Athènes, Mykonos, Santorin, Crète | 希腊、雅典、米科诺斯岛、圣托里尼岛、克里特岛 |
| loi Hoguet | 《霍盖法》（loi Hoguet） |
| crédit Lombard | 伦巴第贷款（Lombard 贷款） |
| family office | 家族办公室 |
| FAQ | (le titre est ajouté par le site : 常见问题) |

**Promesse de rémunération (validée par le client, mot pour mot) :**
« 与通过当地房地产中介购房相比，不会产生任何额外费用。 »
(Ne jamais mentionner de pourcentage d'honoraires : voir `docs/correction-honoraires.md`.)

## Mots-clés SEO chinois par page
| Page | Mot-clé principal |
|---|---|
| home | 欧洲高端房产买方代理 |
| paris | 巴黎豪宅买方代理 / 巴黎买房 |
| offMarketParis | 巴黎非公开房源 |
| riviera | 蔚蓝海岸别墅 / 法国南部买房 |
| luxembourg | 卢森堡买房 |
| goldenVisa | 希腊黄金签证 |
| hotelInvestment | 希腊酒店投资 |
| residentialOffices | 欧洲高端房产投资 |
| hotelsResorts | 购买希腊酒店 |
| residencyVisas | 欧洲投资移民 / 购房居留 |
| blog | 欧洲高端房产博客 |

## Vérification
`pnpm check:content` (depuis /home/user/test) doit passer sans erreur sur vos fichiers.
Comparez aussi visuellement le nombre de `##`, de lignes de tableau et de questions FAQ entre la
version anglaise et la version chinoise : il doit être identique.
