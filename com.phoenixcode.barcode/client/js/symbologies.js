/* Phoenix Code — Complete Catalog of All 111+ Barcode & 2D Symbologies + QR Builders */
(function (global) {
  'use strict';

  var CATEGORIES = [
    { id: 'popular',  label: 'Populaires',         icon: '★' },
    { id: '2d',       label: 'QR & Codes 2D',      icon: '▦' },
    { id: 'retail',   label: 'Commerce (EAN/UPC)', icon: '▌' },
    { id: 'industry', label: 'Logistique & 1D',    icon: '║' },
    { id: 'gs1',      label: 'GS1 & Composites',   icon: '⊞' },
    { id: 'pharma',   label: 'Pharma & Santé',     icon: '✚' },
    { id: 'postal',   label: 'Postal & Courrier',  icon: '✉' }
  ];

  // Curated metadata (French descriptions, defaults, dimensions, hints) for key symbologies
  var CURATED = {
    // --- 2D & QR ---
    qrcode: {
      cat: '2d', popular: true, is2D: true, supportsDesignerQR: true,
      name: 'QR Code',
      desc: 'Code 2D universel (URL, Wi-Fi, vCard, paiement) avec styles vectoriels personnalisés',
      example: 'https://phoenixcode.studio',
      defaultWidthMm: 35, defaultHeightMm: 35, hasText: false,
      hint: 'Tout texte, URL, Wi-Fi, vCard, UTF-8 jusqu’à ~2900 caractères.'
    },
    microqrcode: {
      cat: '2d', is2D: true,
      name: 'Micro QR Code',
      desc: 'Version ultra-compacte du QR Code (1 seul motif de repérage)',
      example: '12345678',
      defaultWidthMm: 18, defaultHeightMm: 18, hasText: false,
      hint: 'Jusqu’à 35 chiffres ou 21 caractères alphanumériques.'
    },
    rectangularmicroqrcode: {
      cat: '2d', is2D: true,
      name: 'rMQR Code (Rectangulaire)',
      desc: 'Micro QR rectangulaire ISO/IEC 23941 pour espaces étroits',
      example: 'PHOENIX-2026',
      defaultWidthMm: 40, defaultHeightMm: 14, hasText: false,
      hint: 'Idéal pour composants électroniques et étiquettes allongées.'
    },
    swissqrcode: {
      cat: '2d', is2D: true,
      name: 'Swiss QR Code (Facture)',
      desc: 'QR-facture suisse normalisé avec croix suisse centrale',
      example: 'SPC\r\n0200\r\n1\r\nCH4431999123000889012\r\nS\r\nPhoenix Studio SA\r\nRue du Lac\r\n12\r\n1204\r\nGenève\r\nCH\r\n\r\n\r\n\r\n\r\n\r\n\r\n\r\n199.95\r\nCHF\r\nS\r\nClient Exemple\r\nRue Centrale\r\n5\r\n1003\r\nLausanne\r\nCH\r\nQRR\r\n210000000003139471430009017\r\nFacture #2026-01\r\nEPD',
      defaultWidthMm: 46, defaultHeightMm: 46, hasText: false,
      hint: 'Format Swiss Payment Standards (46 × 46 mm standard).'
    },
    gs1qrcode: {
      cat: '2d', is2D: true,
      name: 'GS1 QR Code',
      desc: 'QR Code avec identifiants d’application GS1 (AI)',
      example: '(01)09521234543213(10)LOT2026(17)281231',
      defaultWidthMm: 32, defaultHeightMm: 32, hasText: false,
      hint: 'Utilise les parenthèses GS1 : (01)GTIN(10)Lot(17)Date.'
    },
    gs1dlqrcode: {
      cat: '2d', is2D: true,
      name: 'GS1 Digital Link QR',
      desc: 'QR Code nouvelle génération GS1 Sunrise 2027 (URL + GTIN)',
      example: 'HTTPS://ID.GS1.ORG/01/09521234543213/22/PHX-2026',
      defaultWidthMm: 32, defaultHeightMm: 32, hasText: false,
      hint: 'URI GS1 Digital Link compatible caisses et smartphones.'
    },
    datamatrix: {
      cat: '2d', popular: true, is2D: true,
      name: 'Data Matrix (ECC 200)',
      desc: 'Matrice 2D haute densité — industrie, électronique, pharma',
      example: 'PHOENIX-DM-2026-001',
      defaultWidthMm: 25, defaultHeightMm: 25, hasText: false,
      hint: 'Haute lisibilité même à très petite taille (marquage laser/packaging).'
    },
    datamatrixrectangular: {
      cat: '2d', is2D: true,
      name: 'Data Matrix Rectangulaire',
      desc: 'Variante rectangulaire compacte du Data Matrix ECC 200',
      example: 'PHX123456',
      defaultWidthMm: 32, defaultHeightMm: 14, hasText: false
    },
    datamatrixrectangularextension: {
      cat: '2d', is2D: true,
      name: 'Data Matrix Rect. Étendu (DMRE)',
      desc: 'Extension ISO/IEC 21471 pour formats rectangulaires étendus',
      example: 'PHX-DMRE-2026',
      defaultWidthMm: 36, defaultHeightMm: 14, hasText: false
    },
    gs1datamatrix: {
      cat: '2d', is2D: true,
      name: 'GS1 Data Matrix',
      desc: 'Data Matrix officiel pharma (FMD / UDI) et traçabilité GS1',
      example: '(01)03400930000014(17)281231(10)AB1234(21)987654',
      defaultWidthMm: 25, defaultHeightMm: 25, hasText: false,
      hint: 'Standard obligatoire pour les boîtes de médicaments (sérialisation).'
    },
    gs1datamatrixrectangular: {
      cat: '2d', is2D: true,
      name: 'GS1 Data Matrix Rectangulaire',
      desc: 'GS1 Data Matrix au format rectangulaire',
      example: '(01)09521234543213(10)ABCD12',
      defaultWidthMm: 35, defaultHeightMm: 14, hasText: false
    },
    gs1dldatamatrix: {
      cat: '2d', is2D: true,
      name: 'GS1 Digital Link Data Matrix',
      desc: 'Data Matrix encodant un lien GS1 Digital Link',
      example: 'https://id.gs1.org/01/09521234543213/21/12345',
      defaultWidthMm: 28, defaultHeightMm: 28, hasText: false
    },
    pdf417: {
      cat: '2d', popular: true, is2D: true,
      name: 'PDF417',
      desc: 'Code 2D empilé haute capacité (cartes d’embarquement, pièces ID, fret)',
      example: 'PHOENIX CODE VECTOR PDF417 - LOT 2026',
      defaultWidthMm: 60, defaultHeightMm: 20, hasText: false
    },
    pdf417compact: {
      cat: '2d', is2D: true,
      name: 'PDF417 Compact',
      desc: 'Version tronquée sans indicateurs de ligne droits (gain d’espace)',
      example: 'PHOENIX COMPACT PDF417',
      defaultWidthMm: 52, defaultHeightMm: 18, hasText: false
    },
    micropdf417: {
      cat: '2d', is2D: true,
      name: 'MicroPDF417',
      desc: 'Code 2D empilé compact pour petites étiquettes',
      example: 'MICRO-PDF417-2026',
      defaultWidthMm: 40, defaultHeightMm: 16, hasText: false
    },
    azteccode: {
      cat: '2d', popular: true, is2D: true,
      name: 'Aztec Code',
      desc: 'Code 2D à cible centrale (billets de train SNCF/avion, sans marge calme)',
      example: 'PHOENIX-AZTEC-TICKET-2026',
      defaultWidthMm: 30, defaultHeightMm: 30, hasText: false
    },
    azteccodecompact: {
      cat: '2d', is2D: true,
      name: 'Aztec Code Compact',
      desc: 'Variante compacte d’Aztec (1 à 4 couches)',
      example: 'PHX2026',
      defaultWidthMm: 22, defaultHeightMm: 22, hasText: false
    },
    aztecrune: {
      cat: '2d', is2D: true,
      name: 'Aztec Runes',
      desc: 'Micro-code Aztec 11×11 encodant un entier 0–255',
      example: '42',
      defaultWidthMm: 16, defaultHeightMm: 16, hasText: false,
      hint: 'Nombre entier entre 0 et 255.'
    },
    maxicode: {
      cat: '2d', is2D: true,
      name: 'MaxiCode (UPS)',
      desc: 'Code 2D hexagonal à cible centrale utilisé par UPS',
      example: '[)>^03001^02996152382802^029840^029001^0291Z00004951^029UPSN^02906X610^029159^0291234567^0291/1^029^029Y^029634 ALPHA DR^029PITTSBURGH^029PA^029^004',
      defaultWidthMm: 28, defaultHeightMm: 27, hasText: false, extraOpts: { mode: 2, parse: true }
    },
    dotcode: {
      cat: '2d', is2D: true,
      name: 'DotCode',
      desc: 'Code 2D en matrice de points ronds pour impression jet d’encre haute vitesse',
      example: 'PHOENIX-DOTCODE-2026',
      defaultWidthMm: 36, defaultHeightMm: 18, hasText: false
    },
    gs1dotcode: {
      cat: '2d', is2D: true,
      name: 'GS1 DotCode',
      desc: 'DotCode conforme GS1 (tabac, traçabilité haute cadence)',
      example: '(01)09521234543213(10)LOT42',
      defaultWidthMm: 38, defaultHeightMm: 18, hasText: false
    },
    hanxin: {
      cat: '2d', is2D: true,
      name: 'Han Xin Code',
      desc: 'Code 2D haute capacité optimisé chinois / UTF-8',
      example: 'Phoenix Code Han Xin',
      defaultWidthMm: 30, defaultHeightMm: 30, hasText: false
    },
    codeone: {
      cat: '2d', is2D: true,
      name: 'Code One',
      desc: 'Code matriciel 2D haute densité à barre de repérage centrale',
      example: 'PHOENIX CODE ONE',
      defaultWidthMm: 30, defaultHeightMm: 30, hasText: false
    },
    ultracode: {
      cat: '2d', is2D: true,
      name: 'Ultracode (Couleur)',
      desc: 'Code 2D couleur haute densité',
      example: 'Phoenix Ultracode!',
      defaultWidthMm: 32, defaultHeightMm: 28, hasText: false
    },
    d3aqr: {
      cat: '2d', is2D: true,
      name: 'D3 AQR',
      desc: 'Code 2D GS1 Digital Link expérimental',
      example: 'HTTPS://ID.GS1.ORG/01/09521234543213/22/ABC',
      defaultWidthMm: 30, defaultHeightMm: 30, hasText: false
    },

    // --- RETAIL / COMMERCE ---
    ean13: {
      cat: 'retail', popular: true, is2D: false,
      name: 'EAN-13',
      desc: 'Standard mondial grande distribution (12 ou 13 chiffres, clé auto)',
      example: '3760123456784',
      defaultWidthMm: 37.29, defaultHeightMm: 25.93, hasText: true,
      hint: '12 chiffres (clé de contrôle calculée auto) ou 13 chiffres. Ajout +2/+5 possible : 3760123456784 05'
    },
    ean8: {
      cat: 'retail', popular: true, is2D: false,
      name: 'EAN-8',
      desc: 'Code-barres retail compact pour petits produits (7 ou 8 chiffres)',
      example: '95200002',
      defaultWidthMm: 26.73, defaultHeightMm: 21.31, hasText: true,
      hint: '7 chiffres (clé calculée auto) ou 8 chiffres.'
    },
    upca: {
      cat: 'retail', popular: true, is2D: false,
      name: 'UPC-A',
      desc: 'Standard commerce Amérique du Nord (11 ou 12 chiffres)',
      example: '012345678905',
      defaultWidthMm: 37.29, defaultHeightMm: 25.93, hasText: true,
      hint: '11 chiffres (clé auto) ou 12 chiffres.'
    },
    upce: {
      cat: 'retail', is2D: false,
      name: 'UPC-E',
      desc: 'UPC compressé zéro-supprimé (7 ou 8 chiffres)',
      example: '01234558',
      defaultWidthMm: 22.11, defaultHeightMm: 25.93, hasText: true,
      hint: '7 ou 8 chiffres commençant par 0 ou 1.'
    },
    isbn: {
      cat: 'retail', popular: true, is2D: false,
      name: 'ISBN (Livres)',
      desc: 'Code-barres éditorial normalisé pour livres (ISBN-13 / ISBN-10 + prix)',
      example: '978-2-07-036822-8',
      defaultWidthMm: 37.29, defaultHeightMm: 25.93, hasText: true,
      hint: 'Ex : 978-2-07-036822-8 ou avec add-on prix : 978-1-56581-231-4 51995'
    },
    issn: {
      cat: 'retail', is2D: false,
      name: 'ISSN (Presse & Revues)',
      desc: 'Code-barres périodiques, magazines et revues',
      example: '0311-175X 00 17',
      defaultWidthMm: 45, defaultHeightMm: 25, hasText: true
    },
    ismn: {
      cat: 'retail', is2D: false,
      name: 'ISMN (Partitions musicales)',
      desc: 'Code-barres international des partitions imprimées',
      example: '979-0-2605-3211-3',
      defaultWidthMm: 37.29, defaultHeightMm: 25.93, hasText: true
    },
    ean14: {
      cat: 'retail', is2D: false,
      name: 'EAN-14 (GTIN-14)',
      desc: 'Code-barres cartons et unités logistiques GS1-128',
      example: '(01) 0 952 8765 43210 8',
      defaultWidthMm: 65, defaultHeightMm: 25, hasText: true
    },
    ean5: {
      cat: 'retail', is2D: false,
      name: 'EAN-5 (Add-on 5 chiffres)',
      desc: 'Complément 5 chiffres (prix livre / devise)',
      example: '51995',
      defaultWidthMm: 16, defaultHeightMm: 22, hasText: true
    },
    ean2: {
      cat: 'retail', is2D: false,
      name: 'EAN-2 (Add-on 2 chiffres)',
      desc: 'Complément 2 chiffres (numéro de parution presse)',
      example: '05',
      defaultWidthMm: 8, defaultHeightMm: 22, hasText: true
    },
    mands: {
      cat: 'retail', is2D: false,
      name: 'Marks & Spencer (M&S)',
      desc: 'Code-barres interne 7 chiffres Marks & Spencer',
      example: '0642118',
      defaultWidthMm: 28, defaultHeightMm: 20, hasText: true
    },

    // --- INDUSTRY / LOGISTICS 1D ---
    code128: {
      cat: 'industry', popular: true, is2D: false,
      name: 'Code 128',
      desc: 'Code 1D alphanumérique haute densité — le plus polyvalent (ASCII complet)',
      example: 'PHOENIX-2026-001',
      defaultWidthMm: 55, defaultHeightMm: 18, hasText: true,
      hint: 'Accepte tous les caractères ASCII (lettres, chiffres, tirets, symboles).'
    },
    'gs1-128': {
      cat: 'industry', popular: true, is2D: false,
      name: 'GS1-128 (EAN-128)',
      desc: 'Standard logistique et palette avec identifiants d’application GS1',
      example: '(01)09521234543213(17)281231(10)PHX01',
      defaultWidthMm: 75, defaultHeightMm: 22, hasText: true,
      hint: 'Utilisez les parenthèses pour les AI GS1 : (01), (10), (17), (3103)...'
    },
    sscc18: {
      cat: 'industry', is2D: false,
      name: 'SSCC-18 (Palettes)',
      desc: 'Serial Shipping Container Code 18 chiffres pour palettes logistiques',
      example: '(00) 0 9528765 432101234 6',
      defaultWidthMm: 80, defaultHeightMm: 32, hasText: true
    },
    code39: {
      cat: 'industry', popular: true, is2D: false,
      name: 'Code 39',
      desc: 'Code industriel classique (majuscules A–Z, 0–9, - . $ / + % espace)',
      example: 'PHOENIX-39',
      defaultWidthMm: 60, defaultHeightMm: 18, hasText: true
    },
    code39ext: {
      cat: 'industry', is2D: false,
      name: 'Code 39 Étendu (Full ASCII)',
      desc: 'Code 39 supportant les 128 caractères ASCII (minuscules incluses)',
      example: 'Phoenix-39!',
      defaultWidthMm: 65, defaultHeightMm: 18, hasText: true
    },
    code93: {
      cat: 'industry', is2D: false,
      name: 'Code 93',
      desc: 'Évolution plus compacte et sécurisée du Code 39',
      example: 'PHOENIX-93',
      defaultWidthMm: 52, defaultHeightMm: 18, hasText: true
    },
    code93ext: {
      cat: 'industry', is2D: false,
      name: 'Code 93 Étendu',
      desc: 'Code 93 couvrant l’ensemble de la table ASCII',
      example: 'Phoenix-93!',
      defaultWidthMm: 58, defaultHeightMm: 18, hasText: true
    },
    interleaved2of5: {
      cat: 'industry', is2D: false,
      name: 'Interleaved 2 of 5 (ITF)',
      desc: 'Code numérique haute densité pour cartons et entrepôts',
      example: '2401234567',
      defaultWidthMm: 48, defaultHeightMm: 20, hasText: true,
      hint: 'Chiffres uniquement (nombre pair recommandé).'
    },
    itf14: {
      cat: 'industry', popular: true, is2D: false,
      name: 'ITF-14 (Cartons)',
      desc: 'Standard GS1 pour caisses en carton ondulé avec cadre porteur',
      example: '0 952 1234 54321 3',
      defaultWidthMm: 75, defaultHeightMm: 32, hasText: true
    },
    rationalizedCodabar: {
      cat: 'industry', is2D: false,
      name: 'Codabar',
      desc: 'Bibliothèques, banques du sang, laboratoires, colis (début/fin A–D)',
      example: 'A0123456789B',
      defaultWidthMm: 52, defaultHeightMm: 18, hasText: true,
      hint: 'Encadré par les caractères A, B, C ou D (ex: A123456B).'
    },
    code11: {
      cat: 'industry', is2D: false,
      name: 'Code 11',
      desc: 'Télécommunications (chiffres 0–9 et tiret -)',
      example: '012345-6789',
      defaultWidthMm: 48, defaultHeightMm: 18, hasText: true
    },
    msi: {
      cat: 'industry', is2D: false,
      name: 'MSI Plessey',
      desc: 'Étiquettes de rayonnage et gestion de stocks',
      example: '0123456789',
      defaultWidthMm: 50, defaultHeightMm: 18, hasText: true
    },
    plessey: {
      cat: 'industry', is2D: false,
      name: 'Plessey UK',
      desc: 'Code hexadécimal (0–9, A–F) historique bibliothèques & retail UK',
      example: '01234ABCD',
      defaultWidthMm: 54, defaultHeightMm: 18, hasText: true
    },
    telepen: {
      cat: 'industry', is2D: false,
      name: 'Telepen (ASCII)',
      desc: 'Code 1D ASCII complet haute fiabilité',
      example: 'PHOENIX',
      defaultWidthMm: 52, defaultHeightMm: 18, hasText: true
    },
    telepennumeric: {
      cat: 'industry', is2D: false,
      name: 'Telepen Numérique',
      desc: 'Mode double densité numérique Telepen',
      example: '01234567',
      defaultWidthMm: 42, defaultHeightMm: 18, hasText: true
    },

    // --- PHARMA / HEALTHCARE ---
    pharmacode: {
      cat: 'pharma', is2D: false,
      name: 'Pharmacode (Laetus)',
      desc: 'Contrôle d’emballage pharmaceutique (entier de 3 à 131070)',
      example: '117480',
      defaultWidthMm: 35, defaultHeightMm: 14, hasText: false,
      hint: 'Nombre entier entre 3 et 131070.'
    },
    pharmacode2: {
      cat: 'pharma', is2D: false,
      name: 'Pharmacode 2 pistes',
      desc: 'Pharmacode binaire deux pistes (entier 4 à 64570080)',
      example: '117480',
      defaultWidthMm: 35, defaultHeightMm: 14, hasText: false
    },
    code32: {
      cat: 'pharma', is2D: false,
      name: 'Code 32 (Pharmacode Italien)',
      desc: 'Standard pharmaceutique italien (AIC)',
      example: '01234567',
      defaultWidthMm: 38, defaultHeightMm: 16, hasText: true
    },
    pzn: {
      cat: 'pharma', is2D: false,
      name: 'PZN (Pharma Allemagne)',
      desc: 'Pharmazentralnummer 7 ou 8 chiffres',
      example: '123456',
      defaultWidthMm: 46, defaultHeightMm: 16, hasText: true
    },

    // --- POSTAL ---
    onecode: {
      cat: 'postal', is2D: false,
      name: 'USPS Intelligent Mail (IMb)',
      desc: 'Code postal 4 états USPS (20, 25, 29 ou 31 chiffres)',
      example: '0123456709498765432101234567891',
      defaultWidthMm: 65, defaultHeightMm: 5, hasText: false
    },
    postnet: {
      cat: 'postal', is2D: false,
      name: 'USPS POSTNET',
      desc: 'Code postal américain 5, 9 ou 11 chiffres',
      example: '01234',
      defaultWidthMm: 45, defaultHeightMm: 5, hasText: false
    },
    planet: {
      cat: 'postal', is2D: false,
      name: 'USPS PLANET',
      desc: 'Suivi courrier USPS 11 ou 13 chiffres',
      example: '01234567890',
      defaultWidthMm: 55, defaultHeightMm: 5, hasText: false
    },
    royalmail: {
      cat: 'postal', is2D: false,
      name: 'Royal Mail 4-State (RM4SCC)',
      desc: 'Code postal britannique Royal Mail',
      example: 'LE28HS9Z',
      defaultWidthMm: 48, defaultHeightMm: 6, hasText: false
    },
    mailmark: {
      cat: 'postal', is2D: true,
      name: 'Royal Mail Mailmark 2D',
      desc: 'Data Matrix postal Royal Mail UK',
      example: 'JGB 012100123412345678AB19XY1A 0             www.xyz.com',
      defaultWidthMm: 22, defaultHeightMm: 22, hasText: false
    },
    auspost: {
      cat: 'postal', is2D: false,
      name: 'Australia Post 4-State',
      desc: 'Code postal australien 4 états',
      example: '5956439111ABA 9',
      defaultWidthMm: 55, defaultHeightMm: 6, hasText: false
    },
    kix: {
      cat: 'postal', is2D: false,
      name: 'PostNL KIX (Pays-Bas)',
      desc: 'Klant Index néerlandais 4 états',
      example: '1231FZ13XHS',
      defaultWidthMm: 48, defaultHeightMm: 6, hasText: false
    },
    japanpost: {
      cat: 'postal', is2D: false,
      name: 'Japan Post 4-State',
      desc: 'Code postal japonais 4 états',
      example: '6540123789-A-K-Z',
      defaultWidthMm: 58, defaultHeightMm: 6, hasText: false
    },
    identcode: {
      cat: 'postal', is2D: false,
      name: 'Deutsche Post Identcode',
      desc: 'Suivi colis DHL / Deutsche Post (11–12 chiffres)',
      example: '563102430313',
      defaultWidthMm: 52, defaultHeightMm: 22, hasText: true
    },
    leitcode: {
      cat: 'postal', is2D: false,
      name: 'Deutsche Post Leitcode',
      desc: 'Routage postal DHL / Deutsche Post (13–14 chiffres)',
      example: '21348075016401',
      defaultWidthMm: 58, defaultHeightMm: 22, hasText: true
    },
    flattermarken: {
      cat: 'postal', is2D: false,
      name: 'Flattermarken (Reliure)',
      desc: 'Repères de cahiers pour imprimerie et façonnage',
      example: '11099',
      defaultWidthMm: 40, defaultHeightMm: 10, hasText: false
    }
  };

  function inferCategory(bcid) {
    if (CURATED[bcid]) return CURATED[bcid].cat;
    if (/composite|databar|coupon|gs1-cc/i.test(bcid)) return 'gs1';
    if (/hibc|pharma|code32|pzn/i.test(bcid)) return 'pharma';
    if (/post|mail|kix|planet|onecode|identcode|leitcode|flattermarken/i.test(bcid)) return 'postal';
    if (/qr|matrix|pdf417|aztec|maxi|dotcode|hanxin|codeone|ultracode|d3aqr/i.test(bcid)) return '2d';
    if (/ean|upc|isbn|issn|ismn|mands/i.test(bcid)) return 'retail';
    return 'industry';
  }

  function inferIs2D(bcid) {
    if (CURATED[bcid]) return !!CURATED[bcid].is2D;
    return /qr|matrix|pdf417|aztec|maxi|dotcode|hanxin|codeone|ultracode|d3aqr|codablock|code16k|code49|mailmark|composite|stacked|gs1-cc/i.test(bcid);
  }

  // Merge all 111 symbologies from bwipjs.symbolList with our curated French metadata!
  function buildCatalog() {
    var list = [];
    var seen = {};
    var rawList = (global.bwipjs && global.bwipjs.symbolList) ? global.bwipjs.symbolList : [];

    // Ensure curated popular items come first in natural order
    var orderedBcids = [
      'qrcode', 'ean13', 'ean8', 'upca', 'upce', 'code128', 'gs1-128',
      'code39', 'datamatrix', 'pdf417', 'azteccode', 'itf14', 'isbn',
      'gs1datamatrix', 'gs1qrcode', 'swissqrcode', 'microqrcode', 'maxicode', 'dotcode'
    ];
    for (var i = 0; i < rawList.length; i++) {
      if (orderedBcids.indexOf(rawList[i].bcid) === -1) {
        orderedBcids.push(rawList[i].bcid);
      }
    }

    var rawMap = {};
    for (var j = 0; j < rawList.length; j++) {
      rawMap[rawList[j].bcid] = rawList[j];
    }

    for (var k = 0; k < orderedBcids.length; k++) {
      var bcid = orderedBcids[k];
      if (seen[bcid]) continue;
      var raw = rawMap[bcid];
      var cur = CURATED[bcid];
      if (!raw && !cur) continue;
      seen[bcid] = true;

      var is2D = inferIs2D(bcid);
      var cat = inferCategory(bcid);
      var extraOpts = {};
      // Parse bwipjs default opts string first so required options (type, version, category, mode, parse) are preserved
      if (raw && raw.opts) {
        var parts = raw.opts.trim().split(/\s+/);
        for (var p = 0; p < parts.length; p++) {
          var tok = parts[p];
          if (!tok) continue;
          var eq = tok.indexOf('=');
          if (eq > 0) {
            var key = tok.slice(0, eq);
            var val = tok.slice(eq + 1);
            if (key !== 'includetext' && key !== 'guardwhitespace') {
              extraOpts[key] = isNaN(Number(val)) ? val : Number(val);
            }
          } else if (tok !== 'includetext' && tok !== 'guardwhitespace') {
            extraOpts[tok] = true;
          }
        }
      }
      if (cur && cur.extraOpts) {
        for (var ek in cur.extraOpts) {
          if (Object.prototype.hasOwnProperty.call(cur.extraOpts, ek)) {
            extraOpts[ek] = cur.extraOpts[ek];
          }
        }
      }

      list.push({
        bcid: bcid,
        name: (cur && cur.name) || (raw && raw.desc) || bcid,
        desc: (cur && cur.desc) || (raw && raw.desc) || '',
        cat: cat,
        popular: !!(cur && cur.popular),
        is2D: is2D,
        supportsDesignerQR: !!(cur && cur.supportsDesignerQR),
        example: (cur && cur.example) || (raw && raw.text) || '12345678',
        defaultWidthMm: (cur && cur.defaultWidthMm) || (is2D ? 32 : 50),
        defaultHeightMm: (cur && cur.defaultHeightMm) || (is2D ? 32 : 20),
        hasText: cur ? !!cur.hasText : !is2D,
        hint: (cur && cur.hint) || ('Symbologie standard ' + ((raw && raw.desc) || bcid) + '.'),
        extraOpts: extraOpts
      });
    }
    return list;
  }

  // Structured QR Code Payload Generators
  var QR_TEMPLATES = [
    {
      id: 'url',
      label: 'URL / Lien Web',
      fields: [
        { id: 'url', label: 'Adresse Web', type: 'text', placeholder: 'https://phoenixcode.studio', value: 'https://phoenixcode.studio' }
      ],
      build: function (v) { return (v.url || '').trim() || 'https://phoenixcode.studio'; }
    },
    {
      id: 'text',
      label: 'Texte libre',
      fields: [
        { id: 'text', label: 'Contenu texte', type: 'textarea', placeholder: 'Saisissez votre texte...', value: 'Phoenix Code — Vector Barcode Studio' }
      ],
      build: function (v) { return v.text || 'Phoenix Code'; }
    },
    {
      id: 'wifi',
      label: 'Wi-Fi',
      fields: [
        { id: 'ssid', label: 'Nom du réseau (SSID)', type: 'text', placeholder: 'MonWiFi', value: 'Studio_Phoenix_5G' },
        { id: 'pass', label: 'Mot de passe', type: 'text', placeholder: '••••••••', value: 'Phoenix2026!' },
        { id: 'enc',  label: 'Sécurité', type: 'select', options: ['WPA', 'WEP', 'nopass'], value: 'WPA' }
      ],
      build: function (v) {
        var esc = function (s) { return (s || '').replace(/([\\;,:"])/g, '\\$1'); };
        return 'WIFI:T:' + (v.enc || 'WPA') + ';S:' + esc(v.ssid) + ';P:' + esc(v.pass) + ';;';
      }
    },
    {
      id: 'vcard',
      label: 'Carte Contact (vCard)',
      fields: [
        { id: 'fn', label: 'Nom complet', type: 'text', value: 'Alex Laurent' },
        { id: 'org', label: 'Entreprise', type: 'text', value: 'Phoenix Design Studio' },
        { id: 'tel', label: 'Téléphone', type: 'text', value: '+33 6 12 34 56 78' },
        { id: 'email', label: 'E-mail', type: 'text', value: 'contact@phoenixcode.studio' },
        { id: 'url', label: 'Site Web', type: 'text', value: 'https://phoenixcode.studio' }
      ],
      build: function (v) {
        return [
          'BEGIN:VCARD',
          'VERSION:3.0',
          'FN:' + (v.fn || ''),
          v.org ? 'ORG:' + v.org : '',
          v.tel ? 'TEL;TYPE=CELL:' + v.tel : '',
          v.email ? 'EMAIL:' + v.email : '',
          v.url ? 'URL:' + v.url : '',
          'END:VCARD'
        ].filter(Boolean).join('\n');
      }
    },
    {
      id: 'email',
      label: 'E-mail',
      fields: [
        { id: 'to', label: 'Destinataire', type: 'text', value: 'contact@phoenixcode.studio' },
        { id: 'subject', label: 'Objet', type: 'text', value: 'Demande de devis' },
        { id: 'body', label: 'Message', type: 'textarea', value: 'Bonjour,' }
      ],
      build: function (v) {
        return 'mailto:' + (v.to || '') + '?subject=' + encodeURIComponent(v.subject || '') + '&body=' + encodeURIComponent(v.body || '');
      }
    },
    {
      id: 'phone',
      label: 'Téléphone',
      fields: [
        { id: 'tel', label: 'Numéro', type: 'text', value: '+33123456789' }
      ],
      build: function (v) { return 'tel:' + (v.tel || '').replace(/\s+/g, ''); }
    },
    {
      id: 'sms',
      label: 'SMS',
      fields: [
        { id: 'tel', label: 'Numéro', type: 'text', value: '+33612345678' },
        { id: 'msg', label: 'Message', type: 'text', value: 'Bonjour depuis Phoenix Code !' }
      ],
      build: function (v) { return 'SMSTO:' + (v.tel || '') + ':' + (v.msg || ''); }
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      fields: [
        { id: 'tel', label: 'Numéro international (sans +)', type: 'text', value: '33612345678' },
        { id: 'msg', label: 'Message prérempli', type: 'text', value: 'Bonjour !' }
      ],
      build: function (v) {
        var digits = (v.tel || '').replace(/[^0-9]/g, '');
        return 'https://wa.me/' + digits + (v.msg ? '?text=' + encodeURIComponent(v.msg) : '');
      }
    },
    {
      id: 'geo',
      label: 'Localisation GPS',
      fields: [
        { id: 'lat', label: 'Latitude', type: 'text', value: '48.8566' },
        { id: 'lng', label: 'Longitude', type: 'text', value: '2.3522' }
      ],
      build: function (v) { return 'geo:' + (v.lat || '0') + ',' + (v.lng || '0'); }
    },
    {
      id: 'vevent',
      label: 'Événement (Calendrier)',
      fields: [
        { id: 'summary', label: 'Titre', type: 'text', value: 'Lancement Phoenix Code' },
        { id: 'location', label: 'Lieu', type: 'text', value: 'Paris / Studio' },
        { id: 'start', label: 'Début (YYYYMMDDTHHMMSSZ)', type: 'text', value: '20270115T090000Z' },
        { id: 'end', label: 'Fin (YYYYMMDDTHHMMSSZ)', type: 'text', value: '20270115T120000Z' }
      ],
      build: function (v) {
        return [
          'BEGIN:VEVENT',
          'SUMMARY:' + (v.summary || 'Événement'),
          v.location ? 'LOCATION:' + v.location : '',
          'DTSTART:' + (v.start || '20270115T090000Z'),
          'DTEND:' + (v.end || '20270115T120000Z'),
          'END:VEVENT'
        ].filter(Boolean).join('\n');
      }
    },
    {
      id: 'sepa',
      label: 'Paiement SEPA (EPC)',
      fields: [
        { id: 'name', label: 'Bénéficiaire', type: 'text', value: 'Phoenix Design Studio' },
        { id: 'iban', label: 'IBAN', type: 'text', value: 'FR7630006000011234567890189' },
        { id: 'bic', label: 'BIC (optionnel)', type: 'text', value: 'AGRIFRPP' },
        { id: 'amount', label: 'Montant EUR', type: 'text', value: '149.00' },
        { id: 'ref', label: 'Référence / Motif', type: 'text', value: 'Facture 2026-001' }
      ],
      build: function (v) {
        var amt = (v.amount || '').trim();
        return [
          'BCD', '002', '1', 'SCT',
          (v.bic || '').trim(),
          (v.name || '').trim(),
          (v.iban || '').replace(/\s+/g, ''),
          amt ? ('EUR' + amt) : '',
          '', '',
          (v.ref || '').trim()
        ].join('\n');
      }
    }
  ];

  // One-click Packaging, GS1 & Print Studio Presets
  var PACKAGING_PRESETS = [
    {
      id: 'qr-phoenix',
      label: '✦ QR Designer Phénix (35 mm)',
      bcid: 'qrcode',
      width: 35, unit: 'mm',
      qrDotStyle: 'rounded', qrEyeStyle: 'leaf', qrLogo: 'phoenix-fire',
      useEyeColor: true, eyeColor: '#F24405', eclevel: 'H', quietZone: 2,
      colorMode: 'k100', overprint: true
    },
    {
      id: 'ean13-sc2',
      label: 'EAN-13 GS1 SC2 100% (37.29 mm)',
      bcid: 'ean13',
      width: 37.29, barHeight: 22.85, unit: 'mm',
      includeText: true, guardwhitespace: true, textMode: 'outlines',
      colorMode: 'k100', overprint: true, inkspread: 0.15
    },
    {
      id: 'ean13-sc0',
      label: 'EAN-13 GS1 SC0 80% Petit (29.83 mm)',
      bcid: 'ean13',
      width: 29.83, barHeight: 18.28, unit: 'mm',
      includeText: true, guardwhitespace: true, textMode: 'outlines',
      colorMode: 'k100', overprint: true, inkspread: 0.12
    },
    {
      id: 'ean13-sc6',
      label: 'EAN-13 GS1 SC6 150% Carton (55.94 mm)',
      bcid: 'ean13',
      width: 55.94, barHeight: 34.28, unit: 'mm',
      includeText: true, guardwhitespace: true, textMode: 'outlines',
      colorMode: 'k100', overprint: true, inkspread: 0.25
    },
    {
      id: 'qr-business',
      label: 'QR Carte de visite (22 mm)',
      bcid: 'qrcode',
      width: 22, unit: 'mm',
      qrDotStyle: 'square', qrEyeStyle: 'rounded', qrLogo: 'none',
      useEyeColor: false, eclevel: 'M', quietZone: 2,
      colorMode: 'k100', overprint: true
    },
    {
      id: 'qr-poster',
      label: 'QR Affiche / Vitrine (80 mm)',
      bcid: 'qrcode',
      width: 80, unit: 'mm',
      qrDotStyle: 'dots', qrEyeStyle: 'circle', qrLogo: 'phoenix-fire',
      useEyeColor: true, eyeColor: '#F24405', eclevel: 'H', quietZone: 4,
      colorMode: 'k100', overprint: false
    },
    {
      id: 'gs1-dm-pharma',
      label: 'GS1 Data Matrix Pharma FMD (15 mm)',
      bcid: 'gs1datamatrix',
      width: 15, unit: 'mm',
      colorMode: 'k100', overprint: true
    },
    {
      id: 'itf14-carton',
      label: 'ITF-14 Carton Ondulé (100 mm)',
      bcid: 'itf14',
      width: 100, barHeight: 32, unit: 'mm',
      includeText: true, showBorder: true, borderWidth: 4,
      colorMode: 'k100', overprint: true, inkspread: 0.35
    },
    {
      id: 'isbn-book',
      label: 'ISBN Livre Poche (37.29 mm)',
      bcid: 'isbn',
      width: 37.29, barHeight: 22, unit: 'mm',
      includeText: true, guardwhitespace: true, textMode: 'outlines',
      colorMode: 'k100', overprint: true
    },
    {
      id: 'swiss-qr',
      label: 'Swiss QR Facture Officiel (46 mm)',
      bcid: 'swissqrcode',
      width: 46, unit: 'mm',
      colorMode: 'k100', overprint: true
    }
  ];

  global.PhoenixSymbologies = {
    CATEGORIES: CATEGORIES,
    QR_TEMPLATES: QR_TEMPLATES,
    PACKAGING_PRESETS: PACKAGING_PRESETS,
    buildCatalog: buildCatalog
  };
})(typeof window !== 'undefined' ? window : globalThis);
