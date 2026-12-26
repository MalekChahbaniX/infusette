import type { Lang } from "@lib/i18n"

/**
 * Textes des pages d'information (livraison, retours, CGV, confidentialité),
 * en français et en arabe. À faire relire avant le lancement : ce sont des
 * modèles adaptés au droit tunisien, pas un avis juridique.
 */
export type LegalSection = { title: string; paragraphs?: string[]; list?: string[] }
export type LegalPage = { title: string; intro: string; sections: LegalSection[] }

export const LEGAL_UPDATED = "2026-12-13"

const fr = {
  shipping: {
    title: "Livraison",
    intro:
      "Nous livrons dans les 24 gouvernorats de Tunisie, à domicile, avec paiement à la réception. Les frais dépendent de votre gouvernorat et du transporteur choisi.",
    sections: [
      {
        title: "Délais",
        list: [
          "Préparation : votre coffret est préparé sous 24 h ouvrables.",
          "Livraison : 1 à 3 jours ouvrables selon le transporteur et votre région.",
          "Les commandes passées le week-end ou un jour férié partent le jour ouvrable suivant.",
        ],
      },
      {
        title: "Paiement à la livraison",
        paragraphs: [
          "Vous payez en espèces au livreur, à la réception du colis. Le montant exact (articles + livraison) est indiqué sur votre confirmation de commande.",
          "Merci de préparer l'appoint si possible.",
        ],
      },
      {
        title: "Le jour de la livraison",
        list: [
          "Le livreur vous appelle avant de passer : vérifiez que votre numéro de téléphone est correct.",
          "Vérifiez l'état du colis devant le livreur. S'il est abîmé, vous pouvez le refuser.",
          "En cas d'absence, le livreur repasse une seconde fois. Après deux tentatives sans réponse, la commande est annulée.",
        ],
      },
      {
        title: "Suivi de commande",
        paragraphs: [
          "Vous recevez un email de confirmation après votre commande. Si vous avez un compte, le statut de livraison est visible dans « Mes commandes ». Pour toute question, contactez-nous avec votre numéro de commande.",
        ],
      },
    ],
  },
  returns: {
    title: "Retours et remboursements",
    intro:
      "Votre satisfaction compte pour nous. Voici comment retourner un produit ou signaler un problème avec votre commande.",
    sections: [
      {
        title: "Droit de rétractation",
        paragraphs: [
          "Conformément à la loi n° 2000-83 du 9 août 2000 relative aux échanges et au commerce électroniques, vous disposez de 10 jours ouvrables à compter de la réception de votre commande pour vous rétracter, sans avoir à vous justifier.",
        ],
      },
      {
        title: "Conditions de retour",
        list: [
          "Le coffret doit être retourné complet, non ouvert et dans son emballage d'origine scellé.",
          "Pour des raisons d'hygiène et de sécurité alimentaire, un coffret ouvert ne peut pas être repris, sauf s'il est défectueux.",
          "Les frais de retour sont à votre charge, sauf si le produit est défectueux ou ne correspond pas à votre commande.",
        ],
      },
      {
        title: "Colis abîmé ou erreur de commande",
        paragraphs: [
          "Vous pouvez refuser un colis abîmé à la livraison. Si vous constatez un problème après l'ouverture (produit endommagé, article manquant ou erroné), signalez-le sous 48 h via la page Contact, avec votre numéro de commande et une photo. Nous vous renvoyons le bon produit ou vous remboursons, sans frais.",
        ],
      },
      {
        title: "Comment faire ?",
        list: [
          "Contactez-nous via la page Contact en indiquant votre numéro de commande.",
          "Nous vous confirmons l'adresse et les modalités de retour.",
          "Dès réception et vérification du produit, nous vous remboursons dans un délai de 10 jours (virement bancaire ou mandat postal).",
        ],
      },
    ],
  },
  terms: {
    title: "Conditions générales de vente",
    intro:
      "Les présentes conditions s'appliquent à toutes les commandes passées sur la boutique en ligne Infusette. En validant votre commande, vous les acceptez.",
    sections: [
      {
        title: "1. Vendeur",
        paragraphs: [
          "La boutique est exploitée par Infusette, marque tunisienne d'infusions naturelles. Les coordonnées complètes figurent sur la page Contact.",
        ],
      },
      {
        title: "2. Produits",
        paragraphs: [
          "Nos coffrets sont des infusions de plantes 100 % naturelles, sans caféine. Ce sont des produits de bien-être : ils ne sont pas des médicaments et ne remplacent pas un avis médical.",
          "Femmes enceintes ou allaitantes, personnes sous traitement ou allergiques : demandez conseil à votre médecin ou pharmacien et lisez la liste des ingrédients avant consommation.",
          "Les photos sont non contractuelles. Les produits sont proposés dans la limite des stocks disponibles.",
        ],
      },
      {
        title: "3. Prix",
        paragraphs: [
          "Les prix sont indiqués en dinars tunisiens (TND), toutes taxes comprises. Les frais de livraison s'ajoutent et sont affichés avant la validation de la commande. Infusette peut modifier ses prix à tout moment ; le prix appliqué est celui affiché au moment de la commande.",
        ],
      },
      {
        title: "4. Commande",
        paragraphs: [
          "Vous pouvez commander avec ou sans compte. Après validation, vous recevez un email de confirmation. Infusette se réserve le droit d'annuler une commande anormale (coordonnées incomplètes, commandes répétées non retirées, quantités inhabituelles).",
        ],
      },
      {
        title: "5. Paiement",
        paragraphs: [
          "Le paiement se fait en espèces à la livraison. Des moyens de paiement en ligne pourront être proposés ultérieurement ; ils seront alors indiqués lors de la commande.",
        ],
      },
      {
        title: "6. Livraison",
        paragraphs: [
          "La livraison est assurée en Tunisie par nos transporteurs partenaires, dans les délais et aux tarifs indiqués sur la page Livraison. Un retard de livraison ne peut donner lieu à des dommages et intérêts, mais vous pouvez annuler une commande non expédiée en nous contactant.",
        ],
      },
      {
        title: "7. Rétractation et retours",
        paragraphs: [
          "Vous disposez d'un délai de rétractation de 10 jours ouvrables à compter de la réception. Les conditions sont détaillées sur la page Retours et remboursements.",
        ],
      },
      {
        title: "8. Responsabilité",
        paragraphs: [
          "Infusette ne peut être tenue responsable d'une utilisation des produits non conforme aux conseils indiqués, ni des dommages liés à une interruption du site indépendante de sa volonté.",
        ],
      },
      {
        title: "9. Données personnelles",
        paragraphs: [
          "Vos données sont traitées conformément à notre politique de confidentialité.",
        ],
      },
      {
        title: "10. Droit applicable",
        paragraphs: [
          "Les présentes conditions sont soumises au droit tunisien. En cas de litige, une solution amiable sera recherchée en priorité ; à défaut, les tribunaux tunisiens compétents seront saisis.",
        ],
      },
    ],
  },
  privacy: {
    title: "Politique de confidentialité",
    intro:
      "Infusette respecte votre vie privée et protège vos données personnelles, conformément à la loi organique n° 2004-63 du 27 juillet 2004 portant sur la protection des données à caractère personnel.",
    sections: [
      {
        title: "Données collectées",
        list: [
          "Identité et contact : nom, prénom, téléphone, email.",
          "Adresse de livraison et note éventuelle pour le livreur.",
          "Historique de vos commandes.",
          "Si vous créez un compte : votre email et votre mot de passe (enregistré de façon chiffrée, nous ne le connaissons pas).",
          "Les messages envoyés via le formulaire de contact.",
        ],
      },
      {
        title: "Utilisation",
        list: [
          "Préparer, livrer et suivre vos commandes.",
          "Vous envoyer la confirmation de commande et répondre à vos questions.",
          "Améliorer notre boutique (statistiques de ventes anonymes).",
        ],
        paragraphs: ["Nous n'envoyons pas de publicité sans votre accord et ne vendons jamais vos données."],
      },
      {
        title: "Partage",
        paragraphs: [
          "Seules les informations nécessaires à la livraison (nom, téléphone, adresse, montant à encaisser) sont transmises au transporteur choisi. Nos prestataires techniques (hébergement, envoi d'emails) n'accèdent aux données que pour faire fonctionner la boutique.",
        ],
      },
      {
        title: "Conservation",
        list: [
          "Commandes et factures : 10 ans (obligations comptables).",
          "Compte client : jusqu'à sa suppression sur demande.",
          "Messages de contact : 1 an.",
        ],
      },
      {
        title: "Cookies",
        paragraphs: [
          "Le site n'utilise que des cookies indispensables : panier, connexion à votre compte et choix de la langue. Aucun cookie publicitaire ni de suivi tiers.",
        ],
      },
      {
        title: "Sécurité",
        paragraphs: [
          "Le site est servi en HTTPS, les mots de passe sont chiffrés et l'accès à l'administration est protégé.",
        ],
      },
      {
        title: "Vos droits",
        paragraphs: [
          "Vous pouvez accéder à vos données, les faire rectifier ou demander leur suppression, et vous opposer à leur traitement, en nous écrivant via la page Contact. Vous pouvez aussi saisir l'Instance nationale de protection des données personnelles (INPDP).",
        ],
      },
    ],
  },
} satisfies Record<string, LegalPage>

const ar: typeof fr = {
  shipping: {
    title: "التوصيل",
    intro:
      "نوصّل إلى المنزل في ولايات تونس الـ24، مع الدفع عند الاستلام. تختلف معاليم التوصيل حسب الولاية وشركة التوصيل المختارة.",
    sections: [
      {
        title: "الآجال",
        list: [
          "التحضير: تُحضَّر علبتك خلال 24 ساعة عمل.",
          "التوصيل: من يوم إلى 3 أيام عمل حسب شركة التوصيل والجهة.",
          "الطلبات المسجّلة في عطلة نهاية الأسبوع أو يوم عطلة تُرسل في يوم العمل الموالي.",
        ],
      },
      {
        title: "الدفع عند الاستلام",
        paragraphs: [
          "تدفعين نقدًا لعون التوصيل عند استلام الطرد. المبلغ الجملي (المنتجات + التوصيل) مذكور في تأكيد الطلب.",
          "يُرجى تحضير المبلغ بالضبط إن أمكن.",
        ],
      },
      {
        title: "يوم التوصيل",
        list: [
          "يتصل بك عون التوصيل قبل القدوم: تأكدي من صحة رقم هاتفك.",
          "تفقّدي حالة الطرد أمام عون التوصيل، ويمكنك رفضه إن كان متضررًا.",
          "في حال الغياب، يعود عون التوصيل مرة ثانية. بعد محاولتين دون ردّ، يُلغى الطلب.",
        ],
      },
      {
        title: "متابعة الطلب",
        paragraphs: [
          "تصلك رسالة تأكيد عبر البريد الإلكتروني بعد الطلب. إذا كان لديك حساب، تجدين حالة التوصيل في « طلباتي ». لأي سؤال، اتصلي بنا مع ذكر رقم الطلب.",
        ],
      },
    ],
  },
  returns: {
    title: "الإرجاع والاسترجاع",
    intro: "رضاك يهمّنا. إليك طريقة إرجاع منتج أو الإبلاغ عن مشكلة في طلبك.",
    sections: [
      {
        title: "حق العدول",
        paragraphs: [
          "طبقًا للقانون عدد 83 لسنة 2000 المؤرخ في 9 أوت 2000 المتعلق بالمبادلات والتجارة الإلكترونية، لك أجل 10 أيام عمل بداية من تاريخ استلام الطلب للعدول عن الشراء دون الحاجة إلى تبرير.",
        ],
      },
      {
        title: "شروط الإرجاع",
        list: [
          "يجب إرجاع العلبة كاملة وغير مفتوحة وفي غلافها الأصلي المختوم.",
          "لأسباب صحية وتتعلق بسلامة الأغذية، لا يمكن استرجاع علبة مفتوحة إلا إذا كانت معيبة.",
          "معاليم الإرجاع على حسابك، إلا إذا كان المنتج معيبًا أو غير مطابق لطلبك.",
        ],
      },
      {
        title: "طرد متضرر أو خطأ في الطلب",
        paragraphs: [
          "يمكنك رفض الطرد المتضرر عند التوصيل. إذا لاحظت مشكلة بعد الفتح (منتج متضرر أو ناقص أو خاطئ)، أبلغينا خلال 48 ساعة عبر صفحة الاتصال مع رقم الطلب وصورة. نرسل لك المنتج الصحيح أو نعيد لك المبلغ دون أي معلوم.",
        ],
      },
      {
        title: "كيف تتم العملية؟",
        list: [
          "اتصلي بنا عبر صفحة الاتصال مع ذكر رقم الطلب.",
          "نؤكد لك عنوان الإرجاع وطريقته.",
          "بعد استلام المنتج والتثبت منه، نعيد لك المبلغ في أجل 10 أيام (تحويل بنكي أو حوالة بريدية).",
        ],
      },
    ],
  },
  terms: {
    title: "الشروط العامة للبيع",
    intro:
      "تنطبق هذه الشروط على جميع الطلبات المسجّلة في متجر Infusette الإلكتروني. بتأكيد طلبك، فإنك توافقين عليها.",
    sections: [
      {
        title: "1. البائع",
        paragraphs: [
          "يُدار المتجر من قبل Infusette، علامة تونسية للمنقوعات الطبيعية. تجدين بيانات الاتصال كاملة في صفحة الاتصال.",
        ],
      },
      {
        title: "2. المنتجات",
        paragraphs: [
          "علبنا منقوعات أعشاب طبيعية 100٪ وخالية من الكافيين. هي منتجات للعناية والراحة، وليست أدوية ولا تعوّض استشارة الطبيب.",
          "للنساء الحوامل أو المرضعات، أو من يتبعن علاجًا أو لديهن حساسية: يُرجى استشارة الطبيب أو الصيدلي وقراءة قائمة المكونات قبل الاستهلاك.",
          "الصور للتوضيح فقط. المنتجات متوفرة في حدود المخزون.",
        ],
      },
      {
        title: "3. الأسعار",
        paragraphs: [
          "الأسعار بالدينار التونسي وتشمل جميع الأداءات. تُضاف معاليم التوصيل وتظهر قبل تأكيد الطلب. يمكن لـ Infusette تعديل أسعارها في أي وقت، ويُطبَّق السعر المعروض عند الطلب.",
        ],
      },
      {
        title: "4. الطلب",
        paragraphs: [
          "يمكنك الطلب بحساب أو دونه. بعد التأكيد، تصلك رسالة عبر البريد الإلكتروني. تحتفظ Infusette بحق إلغاء أي طلب غير عادي (بيانات ناقصة، طلبات متكررة غير مستلمة، كميات غير معتادة).",
        ],
      },
      {
        title: "5. الدفع",
        paragraphs: [
          "يتم الدفع نقدًا عند الاستلام. قد نوفّر لاحقًا وسائل دفع إلكتروني، وستظهر حينها عند الطلب.",
        ],
      },
      {
        title: "6. التوصيل",
        paragraphs: [
          "يتم التوصيل داخل تونس عبر شركائنا، حسب الآجال والمعاليم المذكورة في صفحة التوصيل. لا يُخوّل التأخير في التوصيل المطالبة بتعويض، لكن يمكنك إلغاء طلب لم يُرسل بعد بالاتصال بنا.",
        ],
      },
      {
        title: "7. العدول والإرجاع",
        paragraphs: [
          "لك أجل 10 أيام عمل للعدول بداية من الاستلام. الشروط مفصّلة في صفحة الإرجاع والاسترجاع.",
        ],
      },
      {
        title: "8. المسؤولية",
        paragraphs: [
          "لا تتحمّل Infusette مسؤولية استعمال المنتجات بطريقة مخالفة للنصائح المذكورة، ولا الأضرار الناتجة عن انقطاع الموقع لأسباب خارجة عن إرادتها.",
        ],
      },
      {
        title: "9. المعطيات الشخصية",
        paragraphs: ["تُعالَج معطياتك طبقًا لسياسة الخصوصية."],
      },
      {
        title: "10. القانون المنطبق",
        paragraphs: [
          "تخضع هذه الشروط للقانون التونسي. في حال نزاع، نبحث أولًا عن حلّ ودّي، وإلا يُرفع النزاع إلى المحاكم التونسية المختصة.",
        ],
      },
    ],
  },
  privacy: {
    title: "سياسة الخصوصية",
    intro:
      "تحترم Infusette حياتك الخاصة وتحمي معطياتك الشخصية، طبقًا للقانون الأساسي عدد 63 لسنة 2004 المؤرخ في 27 جويلية 2004 المتعلق بحماية المعطيات الشخصية.",
    sections: [
      {
        title: "المعطيات التي نجمعها",
        list: [
          "الهوية والاتصال: الاسم واللقب والهاتف والبريد الإلكتروني.",
          "عنوان التوصيل وملاحظة لعون التوصيل إن وُجدت.",
          "سجلّ طلباتك.",
          "عند إنشاء حساب: بريدك الإلكتروني وكلمة المرور (محفوظة بشكل مشفّر ولا نطّلع عليها).",
          "الرسائل المرسلة عبر نموذج الاتصال.",
        ],
      },
      {
        title: "الاستعمال",
        list: [
          "تحضير طلباتك وتوصيلها ومتابعتها.",
          "إرسال تأكيد الطلب والإجابة عن أسئلتك.",
          "تحسين متجرنا (إحصائيات مبيعات مجهولة الهوية).",
        ],
        paragraphs: ["لا نرسل إشهارًا دون موافقتك ولا نبيع معطياتك أبدًا."],
      },
      {
        title: "المشاركة",
        paragraphs: [
          "لا تُرسل إلى شركة التوصيل إلا المعطيات الضرورية (الاسم والهاتف والعنوان والمبلغ المطلوب). لا يطّلع مزوّدونا التقنيون (الاستضافة وإرسال البريد) على المعطيات إلا لتشغيل المتجر.",
        ],
      },
      {
        title: "مدة الحفظ",
        list: [
          "الطلبات والفواتير: 10 سنوات (التزامات محاسبية).",
          "حساب الحريفة: إلى حين حذفه بطلب منها.",
          "رسائل الاتصال: سنة واحدة.",
        ],
      },
      {
        title: "ملفات تعريف الارتباط",
        paragraphs: [
          "لا يستعمل الموقع إلا الملفات الضرورية: السلة والاتصال بالحساب واختيار اللغة. لا ملفات إشهارية ولا تتبّع من أطراف أخرى.",
        ],
      },
      {
        title: "الأمان",
        paragraphs: [
          "يعمل الموقع عبر HTTPS، وكلمات المرور مشفّرة، والدخول إلى الإدارة محميّ.",
        ],
      },
      {
        title: "حقوقك",
        paragraphs: [
          "يمكنك النفاذ إلى معطياتك وطلب تصحيحها أو حذفها، والاعتراض على معالجتها، بمراسلتنا عبر صفحة الاتصال. كما يمكنك التوجه إلى الهيئة الوطنية لحماية المعطيات الشخصية.",
        ],
      },
    ],
  },
}

export type LegalPageKey = keyof typeof fr

export const getLegalPage = (key: LegalPageKey, lang: Lang): LegalPage => (lang === "ar" ? ar : fr)[key]
