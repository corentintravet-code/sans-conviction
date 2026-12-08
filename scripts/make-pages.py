import sys
# Usage : python3 scripts/make-pages.py <adresse e-mail de contact>
head = lambda title: f"""<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>{title} — 100 Convictions</title>
<link rel="icon" type="image/svg+xml" href="icons/icon.svg?v=2" />
<style>
  :root {{ color-scheme: dark; }}
  body {{ margin: 0; background: #0b1022; color: #e9ebff; font: 16px/1.6 system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }}
  main {{ max-width: 720px; margin: 0 auto; padding: 32px 20px 64px; }}
  header {{ display: flex; align-items: center; gap: 14px; margin-bottom: 8px; }}
  header img {{ width: 56px; height: 56px; border-radius: 14px; }}
  .brand {{ font-weight: 800; letter-spacing: .02em; }}
  .brand b {{ color: #ff2f9a; }}
  h1 {{ font-size: 1.7rem; line-height: 1.25; margin: 18px 0 4px; }}
  h2 {{ font-size: 1.15rem; margin: 28px 0 6px; color: #fff; }}
  p, li {{ color: #c9cdf0; }}
  a {{ color: #ff6fb8; }}
  .muted {{ color: #8a90ad; font-size: .9rem; }}
  .card {{ background: #161c38; border: 1px solid #262e55; border-radius: 14px; padding: 14px 18px; margin: 16px 0; }}
  footer {{ margin-top: 40px; font-size: .85rem; color: #8a90ad; }}
</style>
</head>
<body>
<main>
<header><img src="icons/icon-192.png" alt="" /><span class="brand"><b>100</b> CONVICTIONS</span></header>
"""
foot = """<footer><a href="aide.html">Aide et contact</a> · <a href="confidentialite.html">Confidentialité</a> · Éditeur : Corentin TRAVET, entrepreneur individuel</footer>
</main>
</body>
</html>
"""
mail = '<a href="mailto:{0}">{0}</a>'.format(sys.argv[1])

privacy = head('Politique de confidentialité') + f"""
<h1>Politique de confidentialité</h1>
<p class="muted">Dernière mise à jour : 7 décembre 2026</p>

<div class="card"><strong>En bref :</strong> 100 Convictions ne collecte aucune donnée personnelle. Pas de compte, pas de publicité, pas de traceur, pas d’accès au micro, à la caméra, à la localisation, aux contacts ni aux photos.</div>

<h2>1. Qui sommes-nous</h2>
<p>L’application 100 Convictions (« l’Application ») est éditée par Corentin TRAVET, entrepreneur individuel (« nous »). Contact : {mail}.</p>

<h2>2. Les informations qui restent sur ton téléphone</h2>
<p>Pour faire fonctionner une partie, l’Application enregistre uniquement dans la mémoire de ton appareil :</p>
<ul>
<li>les prénoms ou surnoms saisis par les joueurs et les personnages choisis ;</li>
<li>l’état de la partie en cours (scores, jetons, questions déjà jouées), pour la reprendre après une interruption ;</li>
<li>les réglages (son, animations) et le fait que la version complète a été débloquée.</li>
</ul>
<p>Ces informations ne sont jamais envoyées à nos serveurs ni à des tiers : nous n’y avons pas accès. La partie est remplacée quand une nouvelle commence, et tout est effacé quand l’Application est supprimée. Nous conseillons de saisir des prénoms ou surnoms plutôt que des noms complets.</p>

<h2>3. Les débats à l’oral</h2>
<p>Les débats se déroulent à voix haute entre les joueurs. L’Application n’enregistre, n’écoute et ne transcrit aucune parole.</p>

<h2>4. Achats intégrés</h2>
<p>L’achat de la version complète est traité entièrement par l’App Store (Apple) ou Google Play (Google), selon leurs propres conditions et politiques de confidentialité. Nous ne recevons ni tes coordonnées bancaires, ni ton identité, ni ton adresse e-mail. L’Application demande seulement au store si l’achat a été effectué. Apple et Google nous transmettent des rapports de ventes globaux, sans données permettant de t’identifier.</p>

<h2>5. Données traitées par Apple, Google et l’hébergeur</h2>
<p>Apple et Google peuvent collecter des données liées au téléchargement, aux mises à jour et, si tu l’as accepté dans les réglages de ton appareil, aux rapports de plantage. Ces traitements relèvent de leur responsabilité ; nous ne recevons que des statistiques anonymes et agrégées. Ce site et la version web du jeu sont hébergés par GitHub (GitHub Pages), qui peut enregistrer l’adresse IP des visiteurs pour des raisons de sécurité, selon sa propre politique de confidentialité.</p>

<h2>6. Enfants</h2>
<p>L’Application est destinée aux personnes de 13 ans et plus. Comme elle ne collecte aucune donnée, elle ne collecte pas non plus de données d’enfants. La famille « Morale &amp; tabous » aborde des sujets de société sensibles : elle n’est pas incluse dans la version gratuite, et la version complète permet de l’activer ou non avant chaque partie.</p>

<h2>7. Tes droits</h2>
<p>Conformément au Règlement général sur la protection des données (RGPD) et à la loi Informatique et Libertés, tu disposes d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité. Comme nous ne détenons aucune donnée te concernant, tu peux effacer toutes les informations stockées en supprimant l’Application. Pour toute question : {mail}. Tu peux aussi saisir la CNIL (<a href="https://www.cnil.fr">www.cnil.fr</a>).</p>

<h2>8. Sécurité</h2>
<p>Les informations restent sur ton appareil et bénéficient des protections de son système (code de verrouillage, chiffrement). Nous ne transférons aucune donnée hors de l’Union européenne, puisque nous n’en recevons aucune.</p>

<h2>9. Évolutions</h2>
<p>Si une future fonctionnalité devait traiter des données (par exemple un mode avec arbitre par intelligence artificielle qui analyserait la voix), elle serait désactivée par défaut, soumise à ton accord explicite, et cette politique serait mise à jour avant son lancement. La date de mise à jour figure en haut de cette page.</p>
""" + foot

help_ = head('Aide et contact') + f"""
<h1>Aide et contact</h1>
<p>Une question, un bug, une idée de sujet de débat ? Écris-nous à {mail}. Nous répondons en général sous 48 heures.</p>

<h2>Comment jouer ?</h2>
<p>De 3 à 6 joueurs, autour d’un seul téléphone. À chaque manche, le téléphone désigne un joueur actif, un contradicteur et un arbitre, puis tire un sujet et attribue les positions POUR et CONTRE. Le joueur actif a 90 secondes pour convaincre ; l’arbitre lui donne 0, 1 ou 2 points. Le premier à l’objectif (4 ou 6 points) gagne, après un dernier tour d’équité. Les règles complètes sont dans l’application, rubrique « Règles rapides ».</p>

<h2>Quelle différence entre la version gratuite et la version complète ?</h2>
<p>La version gratuite propose 20 sujets de débat dans quatre familles. La version complète, en achat unique sans abonnement, débloque l’ensemble des sujets (plus de 180 aujourd’hui, enrichis régulièrement), la famille « Morale &amp; tabous » et le libre choix des familles à chaque partie.</p>

<h2>J’ai acheté la version complète sur un autre téléphone</h2>
<p>Ouvre <strong>Réglages</strong> puis touche <strong>Restaurer mes achats</strong>, en étant connecté au même compte Apple ou Google que lors de l’achat. La version complète est un achat unique, sans abonnement.</p>

<h2>Ma partie a disparu</h2>
<p>La partie en cours est enregistrée automatiquement sur le téléphone après chaque action. Elle est perdue si l’application est supprimée, si les données de l’application sont effacées, ou si une nouvelle partie est lancée.</p>

<h2>Certains sujets mettent mal à l’aise</h2>
<p>La famille « Morale &amp; tabous » n’est pas incluse dans la version gratuite. Avec la version complète, elle peut être activée ou non avant chaque partie, sur l’écran des joueurs. Dans le jeu, on juge la qualité de l’argumentation, jamais l’opinion : les positions sont tirées au sort.</p>

<h2>Je veux proposer un sujet</h2>
<p>Avec plaisir ! Envoie-le à {mail}. Le jeu s’enrichit régulièrement de nouvelles questions.</p>

<h2>Remboursement</h2>
<p>Les achats sont gérés par Apple et Google. Pour une demande de remboursement, passe par <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a> (iPhone) ou par l’historique de commandes de Google Play (Android).</p>
""" + foot

open('public/confidentialite.html','w').write(privacy)
open('public/aide.html','w').write(help_)
