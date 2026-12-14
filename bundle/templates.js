/**
 * DealSeal's local contract engine: a complete, plain-language freelance
 * agreement built from the brief with clause templates, in code, with no AI
 * call. The core workflow (draft, add or remove clauses, check, edit, copy,
 * export) works at zero cost; AI is an optional accelerator on top
 * (chat edits, section rewrites, deep risk check, other languages).
 *
 * Every value comes from the brief or the user's profile. Anything a
 * contract needs that the brief does not give becomes a visible
 * [PLACEHOLDER] in the contract language.
 */

// Contract languages with local templates, and their locale for numbers and dates.
export const LOCAL_LANGS = { English: "en-GB", Deutsch: "de-DE", "中文": "zh-CN", "Русский": "ru-RU", "हिन्दी": "hi-IN" };
export const hasLocal = (docLang) => docLang in LOCAL_LANGS;

// Optional clauses the user can add with one click.
export const CLAUSES = ["expenses", "support", "rush", "killFee", "forceMajeure", "subcontract"];

const list = (lines) => lines.map((l) => `- ${l}`).join("\n");

/* ------------------------------------------------------------- English */

const en = {
  title: "Freelance Service Agreement",
  ph: { fAddr: "[FREELANCER ADDRESS]", cAddr: "[CLIENT ADDRESS]", country: "[COUNTRY]", price: "[PRICE]", date: "[DATE]", name: "[YOUR NAME]", estimate: "[AMOUNT]", milestones: "[MILESTONES: NAME – SHARE OF FEE – DATE]" },
  head: { parties: "Parties", scope: "Scope of work", timeline: "Timeline", payment: "Fees and payment", revisions: "Revisions and changes", ip: "Ownership and usage rights", confidentiality: "Confidentiality", termination: "Termination", liability: "Liability", general: "General terms",
    expenses: "Expenses and travel", support: "Bug fixes after delivery", rush: "Rush work", killFee: "Cancellation fee", forceMajeure: "Force majeure", subcontract: "Subcontracting" },
  parties: (c) => `This agreement is made between:\n\n${list([`${c.freelancer}${c.role ? `, ${c.role}` : ""}, ${c.fAddr}, ${c.fCountry}${c.email ? `, ${c.email}` : ""} (the "Freelancer")`, `${c.client}, ${c.cAddr}, ${c.cCountry} (the "Client")`])}`,
  scope: (c) => `The Freelancer will deliver:\n\n${c.scopeText}\n\nThe Client provides the information, content, access and feedback the Freelancer needs, on time.\n\nAnything not described above is not included. Extra work is quoted separately and starts only after the Client agrees in writing.`,
  timeline: (c) => [
    `Work starts on ${c.start}${c.depositOn ? ", once the upfront payment has been received" : ""}. The deadline for delivery is ${c.deadline}.`,
    c.milestoneLines ? `Milestones:\n${c.milestoneLines}` : "",
    "If the Client provides input, feedback or approvals late, the deadline moves by the same number of days.",
    c.protective ? "If the Client does not respond to a delivery within 10 working days, the delivery counts as accepted." : "",
  ].filter(Boolean).join("\n\n"),
  payment: (c) => [
    c.model === "hourly" ? `The Freelancer charges ${c.price} per hour. Time is recorded and listed on each invoice.`
      : c.model === "milestones" ? `The total fee is ${c.price}, paid in milestones as set out in the timeline. Each milestone is invoiced when it is delivered.`
      : `The total fee for the work is ${c.price}.`,
    c.depositOn ? (c.model === "hourly"
      ? `Before work starts, the Client pays an advance of ${c.deposit}% of the estimated fee of ${c.estimate}. It is credited against the final invoice.`
      : `${c.deposit}% of the fee${c.depositAmount ? ` (${c.depositAmount})` : ""} is due before work starts.${c.model === "fixed" ? " The rest is invoiced on delivery." : ""}`)
      : c.model === "fixed" ? "The fee is invoiced on delivery." : "",
    c.model === "hourly" ? "The Freelancer invoices at the end of each month and on delivery." : "",
    `Invoices are due within ${c.due} days.${c.late ? ` Late payments incur a fee of ${c.late}% per month.` : ""}`,
    "Costs for third-party services, licences or materials are charged only if the Client approves them in advance.",
    c.protective ? "While an invoice is overdue, the Freelancer may pause the work. The deadline moves accordingly." : "",
  ].filter(Boolean).join("\n\n"),
  revisions: (c) => [
    c.revisions > 0 ? `The fee includes ${c.revisions} ${c.revisions === 1 ? "round" : "rounds"} of revisions. A round is one consolidated list of changes from the Client.` : "The fee does not include revisions.",
    "Additional rounds and changes to the agreed scope are billed separately, at a price agreed in writing before the work starts.",
    c.protective ? "Changes requested after the Client has approved a delivery count as new work." : "",
  ].filter(Boolean).join("\n\n"),
  ip: (c) => [
    { afterPayment: "Once the full fee has been paid, the Client owns the final deliverables. Until then, all rights stay with the Freelancer.",
      onDelivery: "The Client owns the final deliverables on delivery.",
      license: "The Freelancer keeps ownership of the work. The Client receives a non-exclusive, permanent licence to use the final deliverables for the purpose of this project." }[c.ip],
    "Drafts, unused concepts and the Freelancer's own tools, templates and know-how stay with the Freelancer.",
    "The Freelancer may show the finished work in their portfolio unless the Client objects in writing.",
  ].join("\n\n"),
  confidentiality: () => "Both parties keep the other party's non-public information confidential and use it only for this project. This duty continues after the agreement ends.\n\nIt does not apply to information that is already public or that must be disclosed by law.",
  termination: (c) => [
    "Either party can end this agreement in writing.",
    "If the agreement ends early, the Client pays for all work done up to that date." + (c.depositOn ? " The upfront payment is credited against that work and is not refunded if the Client ends the agreement." : ""),
    c.protective ? "If the Client ends the project without cause after work has started, a cancellation fee of 25% of the remaining fee is also due." : "",
    "Either party may end the agreement immediately if the other seriously breaches it and does not fix the breach within 14 days of written notice.",
  ].filter(Boolean).join("\n\n"),
  liability: () => "The Freelancer does the work with professional care.\n\nThe Freelancer's total liability under this agreement is limited to the fees paid, except for damage caused intentionally or by gross negligence. Neither party is liable for indirect damage such as lost profits.",
  general: (c) => `This agreement is governed by the law of ${c.lawCountry}.\n\nIt is the entire agreement between the parties for this project. Changes are only valid in writing; email is enough. If a clause is invalid, the rest stays in force.\n\nThe Freelancer works as an independent contractor, not as an employee of the Client.`,
  clauses: {
    expenses: () => "Travel time and travel costs are not included in the fee. They are charged at cost, and only after the Client has approved them in writing in advance.",
    support: () => "For 30 days after delivery, the Freelancer fixes errors in the delivered work free of charge. New features and changes are not covered.",
    rush: () => "If the Client asks for delivery earlier than agreed, the Freelancer may charge a rush fee of 25% on the affected work, agreed in writing before the work starts.",
    killFee: () => "If the Client cancels the project after work has started, the Client pays for the work done and a cancellation fee of 25% of the remaining fee.",
    forceMajeure: () => "Neither party is responsible for delays caused by events outside its reasonable control, such as serious illness, natural disasters or major outages. The affected party informs the other without delay.",
    subcontract: () => "The Freelancer may use subcontractors for parts of the work. The Freelancer remains responsible for their work and for their confidentiality.",
  },
  email: (c) => ({
    subject: `Agreement for our project – ${c.freelancerShort}`,
    body: `Hi ${c.client},\n\nthank you for the good conversation. Here is the agreement for the project.\n\nIn short: ${c.priceLine}${c.depositOn ? `, ${c.deposit}% upfront before work starts` : ""}, delivery by ${c.deadline}.\n\nPlease review it and send it back signed. If anything is unclear, just reply to this email.\n\nBest regards,\n${c.freelancerShort}`,
  }),
  summary: (c) => [
    `What: ${c.scopeShort}`,
    `Price: ${c.priceLine}`,
    c.depositOn ? `Upfront: ${c.deposit}% before work starts` : "No upfront payment",
    `Timeline: ${c.start} to ${c.deadline}`,
    `Revisions: ${c.revisions} ${c.revisions === 1 ? "round" : "rounds"} included, more are billed`,
    { afterPayment: "Ownership: passes to the client after full payment", onDelivery: "Ownership: passes to the client on delivery", license: "Ownership: stays with the freelancer, the client gets a licence" }[c.ip],
  ],
  priceLine: (c) => (c.model === "hourly" ? `${c.price} per hour` : `${c.price} in total`),
};

/* -------------------------------------------------------------- Deutsch */

const de = {
  title: "Dienstleistungsvertrag (freie Mitarbeit)",
  ph: { fAddr: "[ADRESSE AUFTRAGNEHMER]", cAddr: "[ADRESSE AUFTRAGGEBER]", country: "[LAND]", price: "[PREIS]", date: "[DATUM]", name: "[DEIN NAME]", estimate: "[BETRAG]", milestones: "[MEILENSTEINE: NAME – ANTEIL – DATUM]" },
  head: { parties: "Vertragsparteien", scope: "Leistungsumfang", timeline: "Zeitplan", payment: "Vergütung und Zahlung", revisions: "Korrekturen und Änderungen", ip: "Rechte und Nutzung", confidentiality: "Vertraulichkeit", termination: "Kündigung", liability: "Haftung", general: "Schlussbestimmungen",
    expenses: "Spesen und Reisen", support: "Fehlerbehebung nach Abnahme", rush: "Eilaufträge", killFee: "Stornogebühr", forceMajeure: "Höhere Gewalt", subcontract: "Unterauftragnehmer" },
  parties: (c) => `Dieser Vertrag wird geschlossen zwischen:\n\n${list([`${c.freelancer}${c.role ? `, ${c.role}` : ""}, ${c.fAddr}, ${c.fCountry}${c.email ? `, ${c.email}` : ""} („Auftragnehmer“)`, `${c.client}, ${c.cAddr}, ${c.cCountry} („Auftraggeber“)`])}`,
  scope: (c) => `Der Auftragnehmer liefert:\n\n${c.scopeText}\n\nDer Auftraggeber stellt die nötigen Informationen, Inhalte, Zugänge und Rückmeldungen rechtzeitig bereit.\n\nAlles, was oben nicht beschrieben ist, ist nicht enthalten. Zusatzleistungen werden gesondert angeboten und erst nach schriftlicher Zustimmung des Auftraggebers begonnen.`,
  timeline: (c) => [
    `Die Arbeit beginnt am ${c.start}${c.depositOn ? ", sobald die Anzahlung eingegangen ist" : ""}. Liefertermin ist der ${c.deadline}.`,
    c.milestoneLines ? `Meilensteine:\n${c.milestoneLines}` : "",
    "Liefert der Auftraggeber Inhalte, Feedback oder Freigaben verspätet, verschiebt sich der Liefertermin um dieselbe Anzahl Tage.",
    c.protective ? "Meldet sich der Auftraggeber nicht innerhalb von 10 Werktagen nach einer Lieferung, gilt sie als abgenommen." : "",
  ].filter(Boolean).join("\n\n"),
  payment: (c) => [
    c.model === "hourly" ? `Der Auftragnehmer berechnet ${c.price} pro Stunde. Die Zeit wird erfasst und auf jeder Rechnung aufgeführt.`
      : c.model === "milestones" ? `Die Gesamtvergütung beträgt ${c.price} und wird nach den Meilensteinen im Zeitplan gezahlt. Jeder Meilenstein wird bei Lieferung in Rechnung gestellt.`
      : `Die Gesamtvergütung beträgt ${c.price}.`,
    c.depositOn ? (c.model === "hourly"
      ? `Vor Arbeitsbeginn zahlt der Auftraggeber einen Vorschuss von ${c.deposit} % des geschätzten Honorars von ${c.estimate}. Er wird mit der Schlussrechnung verrechnet.`
      : `${c.deposit} % der Vergütung${c.depositAmount ? ` (${c.depositAmount})` : ""} sind vor Arbeitsbeginn fällig.${c.model === "fixed" ? " Der Rest wird bei Lieferung in Rechnung gestellt." : ""}`)
      : c.model === "fixed" ? "Die Vergütung wird bei Lieferung in Rechnung gestellt." : "",
    c.model === "hourly" ? "Der Auftragnehmer rechnet am Ende jedes Monats und bei Lieferung ab." : "",
    `Rechnungen sind innerhalb von ${c.due} Tagen zahlbar.${c.late ? ` Bei Zahlungsverzug fällt eine Gebühr von ${c.late} % pro Monat an.` : ""}`,
    "Kosten für Leistungen Dritter, Lizenzen oder Material werden nur berechnet, wenn der Auftraggeber sie vorher freigegeben hat.",
    c.protective ? "Solange eine Rechnung überfällig ist, darf der Auftragnehmer die Arbeit unterbrechen. Der Liefertermin verschiebt sich entsprechend." : "",
  ].filter(Boolean).join("\n\n"),
  revisions: (c) => [
    c.revisions > 0 ? `Die Vergütung umfasst ${c.revisions} ${c.revisions === 1 ? "Korrekturschleife" : "Korrekturschleifen"}. Eine Schleife ist eine gesammelte Liste von Änderungswünschen des Auftraggebers.` : "Die Vergütung umfasst keine Korrekturschleifen.",
    "Weitere Schleifen und Änderungen am vereinbarten Umfang werden gesondert berechnet, zu einem Preis, der vorher schriftlich vereinbart wird.",
    c.protective ? "Änderungen nach der Freigabe einer Lieferung gelten als neue Leistung." : "",
  ].filter(Boolean).join("\n\n"),
  ip: (c) => [
    { afterPayment: "Mit vollständiger Zahlung der Vergütung erhält der Auftraggeber die Rechte an den finalen Ergebnissen. Bis dahin bleiben alle Rechte beim Auftragnehmer.",
      onDelivery: "Der Auftraggeber erhält die Rechte an den finalen Ergebnissen mit der Lieferung.",
      license: "Die Rechte bleiben beim Auftragnehmer. Der Auftraggeber erhält ein einfaches, zeitlich unbegrenztes Nutzungsrecht an den finalen Ergebnissen für den Zweck dieses Projekts." }[c.ip],
    "Entwürfe, nicht verwendete Konzepte sowie eigene Werkzeuge, Vorlagen und Know-how des Auftragnehmers bleiben beim Auftragnehmer.",
    "Der Auftragnehmer darf das fertige Ergebnis in seinem Portfolio zeigen, sofern der Auftraggeber nicht schriftlich widerspricht.",
  ].join("\n\n"),
  confidentiality: () => "Beide Parteien behandeln nicht öffentliche Informationen der anderen Partei vertraulich und nutzen sie nur für dieses Projekt. Diese Pflicht gilt auch nach Vertragsende.\n\nSie gilt nicht für Informationen, die bereits öffentlich sind oder gesetzlich offengelegt werden müssen.",
  termination: (c) => [
    "Jede Partei kann diesen Vertrag schriftlich kündigen.",
    "Endet der Vertrag vorzeitig, bezahlt der Auftraggeber alle bis dahin erbrachten Leistungen." + (c.depositOn ? " Die Anzahlung wird damit verrechnet und bei Kündigung durch den Auftraggeber nicht erstattet." : ""),
    c.protective ? "Kündigt der Auftraggeber nach Arbeitsbeginn ohne wichtigen Grund, ist zusätzlich eine Stornogebühr von 25 % der restlichen Vergütung fällig." : "",
    "Jede Partei kann fristlos kündigen, wenn die andere den Vertrag erheblich verletzt und den Verstoß nicht innerhalb von 14 Tagen nach schriftlicher Aufforderung behebt.",
  ].filter(Boolean).join("\n\n"),
  liability: () => "Der Auftragnehmer erbringt die Leistung mit professioneller Sorgfalt.\n\nDie Haftung des Auftragnehmers ist auf die Höhe der gezahlten Vergütung begrenzt, außer bei Vorsatz und grober Fahrlässigkeit. Keine Partei haftet für mittelbare Schäden wie entgangenen Gewinn.",
  general: (c) => `Es gilt das Recht von ${c.lawCountry}.\n\nDieser Vertrag enthält alle Vereinbarungen der Parteien zu diesem Projekt. Änderungen bedürfen der Textform; E-Mail genügt. Ist eine Bestimmung unwirksam, bleibt der Rest wirksam.\n\nDer Auftragnehmer arbeitet als selbstständiger Unternehmer, nicht als Angestellter des Auftraggebers.`,
  clauses: {
    expenses: () => "Reisezeit und Reisekosten sind nicht in der Vergütung enthalten. Sie werden zu Selbstkosten berechnet, und nur nach vorheriger schriftlicher Freigabe durch den Auftraggeber.",
    support: () => "30 Tage lang nach der Lieferung behebt der Auftragnehmer Fehler in der gelieferten Arbeit kostenlos. Neue Funktionen und Änderungen sind nicht enthalten.",
    rush: () => "Wünscht der Auftraggeber eine frühere Lieferung als vereinbart, darf der Auftragnehmer einen Eilzuschlag von 25 % auf die betroffene Arbeit berechnen, der vorher schriftlich vereinbart wird.",
    killFee: () => "Storniert der Auftraggeber das Projekt nach Arbeitsbeginn, bezahlt er die erbrachten Leistungen und eine Stornogebühr von 25 % der restlichen Vergütung.",
    forceMajeure: () => "Keine Partei ist für Verzögerungen verantwortlich, die durch Ereignisse außerhalb ihres Einflusses entstehen, etwa schwere Krankheit, Naturkatastrophen oder größere Ausfälle. Die betroffene Partei informiert die andere unverzüglich.",
    subcontract: () => "Der Auftragnehmer darf für Teile der Arbeit Unterauftragnehmer einsetzen. Er bleibt für deren Arbeit und deren Vertraulichkeit verantwortlich.",
  },
  email: (c) => ({
    subject: `Vertrag für unser Projekt – ${c.freelancerShort}`,
    body: `Hallo ${c.client},\n\ndanke für das gute Gespräch. Anbei der Vertrag für das Projekt.\n\nKurz zusammengefasst: ${c.priceLine}${c.depositOn ? `, ${c.deposit} % Anzahlung vor Arbeitsbeginn` : ""}, Lieferung bis ${c.deadline}.\n\nBitte schau ihn dir an und schick ihn unterschrieben zurück. Wenn etwas unklar ist, antworte einfach auf diese E-Mail.\n\nViele Grüße\n${c.freelancerShort}`,
  }),
  summary: (c) => [
    `Was: ${c.scopeShort}`,
    `Preis: ${c.priceLine}`,
    c.depositOn ? `Anzahlung: ${c.deposit} % vor Arbeitsbeginn` : "Keine Anzahlung",
    `Zeitraum: ${c.start} bis ${c.deadline}`,
    `Korrekturen: ${c.revisions} ${c.revisions === 1 ? "Schleife" : "Schleifen"} inklusive, weitere werden berechnet`,
    { afterPayment: "Rechte: gehen nach vollständiger Zahlung an den Kunden", onDelivery: "Rechte: gehen mit der Lieferung an den Kunden", license: "Rechte: bleiben beim Freelancer, der Kunde erhält ein Nutzungsrecht" }[c.ip],
  ],
  priceLine: (c) => (c.model === "hourly" ? `${c.price} pro Stunde` : `${c.price} gesamt`),
};

/* ---------------------------------------------------------------- 中文 */

const zh = {
  title: "自由职业服务协议",
  ph: { fAddr: "[服务方地址]", cAddr: "[委托方地址]", country: "[国家]", price: "[价格]", date: "[日期]", name: "[你的姓名]", estimate: "[金额]", milestones: "[里程碑：名称 – 费用比例 – 日期]" },
  head: { parties: "协议双方", scope: "服务内容", timeline: "时间安排", payment: "费用与付款", revisions: "修改与变更", ip: "所有权与使用权", confidentiality: "保密", termination: "终止", liability: "责任", general: "一般条款",
    expenses: "费用与差旅", support: "交付后的错误修复", rush: "加急工作", killFee: "取消费", forceMajeure: "不可抗力", subcontract: "分包" },
  parties: (c) => `本协议由以下双方签订：\n\n${list([`${c.freelancer}${c.role ? `，${c.role}` : ""}，${c.fAddr}，${c.fCountry}${c.email ? `，${c.email}` : ""}（“服务方”）`, `${c.client}，${c.cAddr}，${c.cCountry}（“委托方”）`])}`,
  scope: (c) => `服务方将交付：\n\n${c.scopeText}\n\n委托方应按时提供服务方所需的信息、内容、权限和反馈。\n\n上述未列明的内容不包括在内。额外工作另行报价，并在委托方书面同意后才开始。`,
  timeline: (c) => [
    `工作于${c.start}开始${c.depositOn ? "（以收到预付款为准）" : ""}。交付截止日期为${c.deadline}。`,
    c.milestoneLines ? `里程碑：\n${c.milestoneLines}` : "",
    "如委托方延迟提供资料、反馈或确认，交付日期相应顺延同样天数。",
    c.protective ? "如委托方在交付后 10 个工作日内未作答复，视为验收通过。" : "",
  ].filter(Boolean).join("\n\n"),
  payment: (c) => [
    c.model === "hourly" ? `服务方按每小时 ${c.price} 收费。工作时间会记录并列在每张发票上。`
      : c.model === "milestones" ? `总费用为 ${c.price}，按时间安排中的里程碑支付。每个里程碑在交付时开具发票。`
      : `本项目总费用为 ${c.price}。`,
    c.depositOn ? (c.model === "hourly"
      ? `工作开始前，委托方支付预估费用 ${c.estimate} 的 ${c.deposit}% 作为预付款，该款项在最终发票中抵扣。`
      : `费用的 ${c.deposit}%${c.depositAmount ? `（${c.depositAmount}）` : ""}须在工作开始前支付。${c.model === "fixed" ? "余款在交付时开具发票。" : ""}`)
      : c.model === "fixed" ? "费用在交付时开具发票。" : "",
    c.model === "hourly" ? "服务方在每月月底及交付时开具发票。" : "",
    `发票须在 ${c.due} 天内支付。${c.late ? `逾期付款每月收取 ${c.late}% 的滞纳金。` : ""}`,
    "第三方服务、授权或材料费用，仅在委托方事先同意后收取。",
    c.protective ? "发票逾期期间，服务方可暂停工作，交付日期相应顺延。" : "",
  ].filter(Boolean).join("\n\n"),
  revisions: (c) => [
    c.revisions > 0 ? `费用包含 ${c.revisions} 轮修改。一轮修改指委托方一次性汇总提出的修改意见。` : "费用不包含修改。",
    "额外的修改轮次及对约定范围的变更另行收费，价格须在开始前书面约定。",
    c.protective ? "委托方确认交付后再提出的修改视为新工作。" : "",
  ].filter(Boolean).join("\n\n"),
  ip: (c) => [
    { afterPayment: "委托方付清全部费用后，取得最终交付成果的所有权。在此之前，所有权利归服务方所有。",
      onDelivery: "委托方在交付时取得最终交付成果的所有权。",
      license: "作品所有权归服务方。委托方获得为本项目目的使用最终交付成果的非独占、永久许可。" }[c.ip],
    "草稿、未采用的方案以及服务方自己的工具、模板和专业知识仍归服务方所有。",
    "除非委托方书面反对，服务方可在作品集中展示完成的作品。",
  ].join("\n\n"),
  confidentiality: () => "双方对另一方的非公开信息保密，并仅用于本项目。该义务在协议终止后继续有效。\n\n已公开的信息或依法必须披露的信息不在此限。",
  termination: (c) => [
    "任何一方均可书面终止本协议。",
    "协议提前终止的，委托方须支付截至终止日已完成的全部工作。" + (c.depositOn ? "预付款用于抵扣该部分工作；如由委托方终止，预付款不予退还。" : ""),
    c.protective ? "如委托方在工作开始后无正当理由终止项目，还须支付剩余费用 25% 的取消费。" : "",
    "如一方严重违约，且在收到书面通知后 14 天内未予纠正，另一方可立即终止本协议。",
  ].filter(Boolean).join("\n\n"),
  liability: () => "服务方以专业的谨慎态度完成工作。\n\n服务方在本协议下的全部责任以已支付的费用为限，故意或重大过失造成的损害除外。任何一方均不对利润损失等间接损失负责。",
  general: (c) => `本协议适用${c.lawCountry}法律。\n\n本协议构成双方就本项目的完整约定。任何变更须以书面形式作出，电子邮件即可。如某一条款无效，其余条款继续有效。\n\n服务方以独立承包人身份工作，而非委托方的雇员。`,
  clauses: {
    expenses: () => "差旅时间和差旅费用不包含在费用中，按实际成本收取，且须事先获得委托方书面批准。",
    support: () => "交付后 30 天内，服务方免费修复已交付工作中的错误。新功能和变更不在此列。",
    rush: () => "如委托方要求提前交付，服务方可对相关工作收取 25% 的加急费，须在开始前书面约定。",
    killFee: () => "如委托方在工作开始后取消项目，须支付已完成的工作以及剩余费用 25% 的取消费。",
    forceMajeure: () => "任何一方均不对超出其合理控制的事件（如重病、自然灾害或重大故障）造成的延误负责。受影响一方应及时通知另一方。",
    subcontract: () => "服务方可将部分工作分包给他人，并对分包方的工作及保密义务承担责任。",
  },
  email: (c) => ({
    subject: `我们项目的协议 – ${c.freelancerShort}`,
    body: `${c.client}，您好：\n\n感谢之前的沟通。附上本项目的协议。\n\n简要说明：${c.priceLine}${c.depositOn ? `，开工前预付 ${c.deposit}%` : ""}，${c.deadline}前交付。\n\n请审阅后签字发回。如有任何疑问，直接回复这封邮件即可。\n\n此致\n${c.freelancerShort}`,
  }),
  summary: (c) => [
    `内容：${c.scopeShort}`,
    `价格：${c.priceLine}`,
    c.depositOn ? `预付款：开工前支付 ${c.deposit}%` : "无预付款",
    `时间：${c.start} 至 ${c.deadline}`,
    `修改：包含 ${c.revisions} 轮，额外修改另行收费`,
    { afterPayment: "所有权：付清全款后归客户", onDelivery: "所有权：交付时归客户", license: "所有权：归自由职业者，客户获得使用许可" }[c.ip],
  ],
  priceLine: (c) => (c.model === "hourly" ? `每小时 ${c.price}` : `总计 ${c.price}`),
};

/* ------------------------------------------------------------- Русский */

const ru = {
  title: "Договор об оказании услуг (фриланс)",
  ph: { fAddr: "[АДРЕС ИСПОЛНИТЕЛЯ]", cAddr: "[АДРЕС ЗАКАЗЧИКА]", country: "[СТРАНА]", price: "[ЦЕНА]", date: "[ДАТА]", name: "[ВАШЕ ИМЯ]", estimate: "[СУММА]", milestones: "[ЭТАПЫ: НАЗВАНИЕ – ДОЛЯ ОПЛАТЫ – ДАТА]" },
  head: { parties: "Стороны", scope: "Объём работ", timeline: "Сроки", payment: "Стоимость и оплата", revisions: "Правки и изменения", ip: "Права и использование", confidentiality: "Конфиденциальность", termination: "Расторжение", liability: "Ответственность", general: "Заключительные положения",
    expenses: "Расходы и поездки", support: "Исправление ошибок после сдачи", rush: "Срочная работа", killFee: "Плата за отмену", forceMajeure: "Форс-мажор", subcontract: "Субподрядчики" },
  parties: (c) => `Настоящий договор заключён между:\n\n${list([`${c.freelancer}${c.role ? `, ${c.role}` : ""}, ${c.fAddr}, ${c.fCountry}${c.email ? `, ${c.email}` : ""} («Исполнитель»)`, `${c.client}, ${c.cAddr}, ${c.cCountry} («Заказчик»)`])}`,
  scope: (c) => `Исполнитель выполняет и передаёт:\n\n${c.scopeText}\n\nЗаказчик своевременно предоставляет информацию, материалы, доступы и обратную связь, необходимые Исполнителю.\n\nВсё, что не описано выше, в объём работ не входит. Дополнительные работы оцениваются отдельно и начинаются только после письменного согласия Заказчика.`,
  timeline: (c) => [
    `Работа начинается ${c.start}${c.depositOn ? " после получения предоплаты" : ""}. Срок сдачи — ${c.deadline}.`,
    c.milestoneLines ? `Этапы:\n${c.milestoneLines}` : "",
    "Если Заказчик с опозданием предоставляет материалы, отзывы или согласования, срок сдачи сдвигается на то же число дней.",
    c.protective ? "Если Заказчик не отвечает в течение 10 рабочих дней после сдачи, работа считается принятой." : "",
  ].filter(Boolean).join("\n\n"),
  payment: (c) => [
    c.model === "hourly" ? `Ставка Исполнителя — ${c.price} в час. Время учитывается и указывается в каждом счёте.`
      : c.model === "milestones" ? `Общая стоимость — ${c.price}, оплата по этапам, указанным в разделе о сроках. Каждый этап выставляется к оплате при сдаче.`
      : `Общая стоимость работ — ${c.price}.`,
    c.depositOn ? (c.model === "hourly"
      ? `До начала работы Заказчик вносит аванс в размере ${c.deposit}% от оценочной стоимости ${c.estimate}. Аванс засчитывается в итоговый счёт.`
      : `${c.deposit}% стоимости${c.depositAmount ? ` (${c.depositAmount})` : ""} оплачиваются до начала работы.${c.model === "fixed" ? " Остаток выставляется к оплате при сдаче." : ""}`)
      : c.model === "fixed" ? "Стоимость выставляется к оплате при сдаче." : "",
    c.model === "hourly" ? "Исполнитель выставляет счета в конце каждого месяца и при сдаче работы." : "",
    `Счета оплачиваются в течение ${c.due} дней.${c.late ? ` За просрочку оплаты начисляется ${c.late}% в месяц.` : ""}`,
    "Расходы на услуги третьих лиц, лицензии или материалы оплачиваются только по предварительному согласию Заказчика.",
    c.protective ? "Пока счёт просрочен, Исполнитель вправе приостановить работу; срок сдачи сдвигается соответственно." : "",
  ].filter(Boolean).join("\n\n"),
  revisions: (c) => [
    c.revisions > 0 ? `Стоимость включает ${c.revisions} ${c.revisions === 1 ? "раунд" : c.revisions < 5 ? "раунда" : "раундов"} правок. Раунд — это один сводный список изменений от Заказчика.` : "Стоимость не включает правки.",
    "Дополнительные раунды и изменения согласованного объёма оплачиваются отдельно по цене, письменно согласованной до начала работы.",
    c.protective ? "Изменения, запрошенные после того, как Заказчик принял работу, считаются новой работой." : "",
  ].filter(Boolean).join("\n\n"),
  ip: (c) => [
    { afterPayment: "После полной оплаты Заказчик получает права на итоговые результаты. До этого все права остаются у Исполнителя.",
      onDelivery: "Заказчик получает права на итоговые результаты при их передаче.",
      license: "Права остаются у Исполнителя. Заказчик получает неисключительную бессрочную лицензию на использование итоговых результатов для целей этого проекта." }[c.ip],
    "Черновики, неиспользованные концепции, а также собственные инструменты, шаблоны и ноу-хау Исполнителя остаются у Исполнителя.",
    "Исполнитель вправе показывать готовую работу в портфолио, если Заказчик письменно не возражает.",
  ].join("\n\n"),
  confidentiality: () => "Каждая сторона сохраняет конфиденциальность непубличной информации другой стороны и использует её только для этого проекта. Обязанность сохраняется после окончания договора.\n\nОна не распространяется на общедоступную информацию и на информацию, которую необходимо раскрыть по закону.",
  termination: (c) => [
    "Любая сторона может расторгнуть договор письменно.",
    "При досрочном расторжении Заказчик оплачивает всю работу, выполненную до этой даты." + (c.depositOn ? " Предоплата засчитывается в эту работу и не возвращается, если договор расторгает Заказчик." : ""),
    c.protective ? "Если Заказчик без уважительной причины прекращает проект после начала работы, дополнительно уплачивается плата за отмену в размере 25% от оставшейся стоимости." : "",
    "Любая сторона может расторгнуть договор немедленно, если другая существенно его нарушает и не устраняет нарушение в течение 14 дней после письменного уведомления.",
  ].filter(Boolean).join("\n\n"),
  liability: () => "Исполнитель выполняет работу с профессиональной добросовестностью.\n\nОбщая ответственность Исполнителя по договору ограничена суммой полученной оплаты, кроме случаев умысла или грубой неосторожности. Ни одна из сторон не отвечает за косвенные убытки, например упущенную выгоду.",
  general: (c) => `К договору применяется право страны: ${c.lawCountry}.\n\nДоговор содержит все договорённости сторон по этому проекту. Изменения действительны только в письменной форме; электронной почты достаточно. Если какое-либо положение недействительно, остальные сохраняют силу.\n\nИсполнитель работает как независимый подрядчик, а не как сотрудник Заказчика.`,
  clauses: {
    expenses: () => "Время и расходы на поездки не входят в стоимость. Они оплачиваются по фактическим затратам и только после предварительного письменного согласия Заказчика.",
    support: () => "В течение 30 дней после сдачи Исполнитель бесплатно исправляет ошибки в переданной работе. Новые функции и изменения сюда не входят.",
    rush: () => "Если Заказчик просит сдать работу раньше согласованного срока, Исполнитель вправе взять наценку за срочность 25% на соответствующую работу, согласованную письменно заранее.",
    killFee: () => "Если Заказчик отменяет проект после начала работы, он оплачивает выполненную работу и плату за отмену в размере 25% от оставшейся стоимости.",
    forceMajeure: () => "Ни одна из сторон не отвечает за задержки, вызванные событиями вне её разумного контроля, такими как тяжёлая болезнь, стихийные бедствия или крупные сбои. Пострадавшая сторона незамедлительно уведомляет другую.",
    subcontract: () => "Исполнитель вправе привлекать субподрядчиков к части работы. Исполнитель отвечает за их работу и соблюдение ими конфиденциальности.",
  },
  email: (c) => ({
    subject: `Договор по нашему проекту – ${c.freelancerShort}`,
    body: `Здравствуйте, ${c.client}!\n\nСпасибо за разговор. Направляю договор по проекту.\n\nКоротко: ${c.priceLine}${c.depositOn ? `, ${c.deposit}% предоплаты до начала работы` : ""}, сдача до ${c.deadline}.\n\nПожалуйста, просмотрите его и пришлите подписанным. Если что-то непонятно, просто ответьте на это письмо.\n\nС уважением,\n${c.freelancerShort}`,
  }),
  summary: (c) => [
    `Что: ${c.scopeShort}`,
    `Цена: ${c.priceLine}`,
    c.depositOn ? `Предоплата: ${c.deposit}% до начала работы` : "Без предоплаты",
    `Сроки: с ${c.start} по ${c.deadline}`,
    `Правки: включено раундов — ${c.revisions}, дополнительные оплачиваются`,
    { afterPayment: "Права: переходят к клиенту после полной оплаты", onDelivery: "Права: переходят к клиенту при сдаче", license: "Права: остаются у фрилансера, клиент получает лицензию" }[c.ip],
  ],
  priceLine: (c) => (c.model === "hourly" ? `${c.price} в час` : `${c.price} всего`),
};

/* -------------------------------------------------------------- हिन्दी */

const hi = {
  title: "फ्रीलांस सेवा अनुबंध",
  ph: { fAddr: "[फ्रीलांसर का पता]", cAddr: "[क्लाइंट का पता]", country: "[देश]", price: "[कीमत]", date: "[तारीख]", name: "[आपका नाम]", estimate: "[राशि]", milestones: "[चरण: नाम – शुल्क का हिस्सा – तारीख]" },
  head: { parties: "पक्षकार", scope: "काम का दायरा", timeline: "समय-सीमा", payment: "शुल्क और भुगतान", revisions: "संशोधन और बदलाव", ip: "स्वामित्व और उपयोग के अधिकार", confidentiality: "गोपनीयता", termination: "समाप्ति", liability: "दायित्व", general: "सामान्य शर्तें",
    expenses: "खर्च और यात्रा", support: "डिलीवरी के बाद गलतियों का सुधार", rush: "जल्दी का काम", killFee: "रद्द करने का शुल्क", forceMajeure: "अप्रत्याशित घटना", subcontract: "उप-ठेकेदार" },
  parties: (c) => `यह अनुबंध इनके बीच किया जाता है:\n\n${list([`${c.freelancer}${c.role ? `, ${c.role}` : ""}, ${c.fAddr}, ${c.fCountry}${c.email ? `, ${c.email}` : ""} ("फ्रीलांसर")`, `${c.client}, ${c.cAddr}, ${c.cCountry} ("क्लाइंट")`])}`,
  scope: (c) => `फ्रीलांसर यह डिलीवर करेगा:\n\n${c.scopeText}\n\nक्लाइंट समय पर वह जानकारी, सामग्री, एक्सेस और फ़ीडबैक देगा जिसकी फ्रीलांसर को ज़रूरत है।\n\nऊपर जो नहीं लिखा है, वह शामिल नहीं है। अतिरिक्त काम का अलग से कोटेशन दिया जाएगा और क्लाइंट की लिखित सहमति के बाद ही शुरू होगा।`,
  timeline: (c) => [
    `काम ${c.start} को शुरू होगा${c.depositOn ? ", अग्रिम भुगतान मिलने के बाद" : ""}। डिलीवरी की अंतिम तारीख ${c.deadline} है।`,
    c.milestoneLines ? `चरण:\n${c.milestoneLines}` : "",
    "अगर क्लाइंट सामग्री, फ़ीडबैक या मंज़ूरी देर से देता है, तो डिलीवरी की तारीख उतने ही दिन आगे बढ़ जाएगी।",
    c.protective ? "अगर क्लाइंट डिलीवरी के 10 कार्य-दिवसों के भीतर जवाब नहीं देता, तो डिलीवरी स्वीकृत मानी जाएगी।" : "",
  ].filter(Boolean).join("\n\n"),
  payment: (c) => [
    c.model === "hourly" ? `फ्रीलांसर ${c.price} प्रति घंटा लेता है। समय दर्ज किया जाएगा और हर इनवॉइस पर दिखाया जाएगा।`
      : c.model === "milestones" ? `कुल शुल्क ${c.price} है, जिसका भुगतान समय-सीमा में दिए गए चरणों के अनुसार होगा। हर चरण की डिलीवरी पर इनवॉइस भेजा जाएगा।`
      : `काम का कुल शुल्क ${c.price} है।`,
    c.depositOn ? (c.model === "hourly"
      ? `काम शुरू होने से पहले क्लाइंट ${c.estimate} के अनुमानित शुल्क का ${c.deposit}% अग्रिम देगा। यह अंतिम इनवॉइस में समायोजित होगा।`
      : `शुल्क का ${c.deposit}%${c.depositAmount ? ` (${c.depositAmount})` : ""} काम शुरू होने से पहले देय है।${c.model === "fixed" ? " बाकी राशि का इनवॉइस डिलीवरी पर भेजा जाएगा।" : ""}`)
      : c.model === "fixed" ? "शुल्क का इनवॉइस डिलीवरी पर भेजा जाएगा।" : "",
    c.model === "hourly" ? "फ्रीलांसर हर महीने के अंत में और डिलीवरी पर इनवॉइस भेजेगा।" : "",
    `इनवॉइस ${c.due} दिनों के भीतर देय हैं।${c.late ? ` देर से भुगतान पर ${c.late}% प्रति माह शुल्क लगेगा।` : ""}`,
    "तीसरे पक्ष की सेवाओं, लाइसेंस या सामग्री का खर्च तभी लिया जाएगा जब क्लाइंट पहले से मंज़ूरी दे।",
    c.protective ? "जब तक कोई इनवॉइस बकाया है, फ्रीलांसर काम रोक सकता है; डिलीवरी की तारीख उसी हिसाब से आगे बढ़ेगी।" : "",
  ].filter(Boolean).join("\n\n"),
  revisions: (c) => [
    c.revisions > 0 ? `शुल्क में ${c.revisions} राउंड संशोधन शामिल हैं। एक राउंड क्लाइंट की ओर से बदलावों की एक संयुक्त सूची है।` : "शुल्क में कोई संशोधन शामिल नहीं है।",
    "अतिरिक्त राउंड और तय दायरे में बदलाव का शुल्क अलग से लिया जाएगा, जिसकी कीमत काम शुरू होने से पहले लिखित में तय होगी।",
    c.protective ? "किसी डिलीवरी को क्लाइंट की मंज़ूरी के बाद माँगे गए बदलाव नया काम माने जाएँगे।" : "",
  ].filter(Boolean).join("\n\n"),
  ip: (c) => [
    { afterPayment: "पूरा शुल्क मिलने के बाद अंतिम डिलीवरेबल्स का स्वामित्व क्लाइंट का होगा। तब तक सभी अधिकार फ्रीलांसर के पास रहेंगे।",
      onDelivery: "डिलीवरी पर अंतिम डिलीवरेबल्स का स्वामित्व क्लाइंट का होगा।",
      license: "काम का स्वामित्व फ्रीलांसर के पास रहेगा। क्लाइंट को इस प्रोजेक्ट के उद्देश्य के लिए अंतिम डिलीवरेबल्स के उपयोग का गैर-अनन्य, स्थायी लाइसेंस मिलेगा।" }[c.ip],
    "ड्राफ़्ट, उपयोग न हुए कॉन्सेप्ट और फ्रीलांसर के अपने टूल, टेम्पलेट और जानकारी फ्रीलांसर के पास रहेंगे।",
    "जब तक क्लाइंट लिखित में आपत्ति न करे, फ्रीलांसर पूरा काम अपने पोर्टफ़ोलियो में दिखा सकता है।",
  ].join("\n\n"),
  confidentiality: () => "दोनों पक्ष एक-दूसरे की गैर-सार्वजनिक जानकारी गोपनीय रखेंगे और उसका उपयोग केवल इस प्रोजेक्ट के लिए करेंगे। यह दायित्व अनुबंध समाप्त होने के बाद भी लागू रहेगा।\n\nयह उस जानकारी पर लागू नहीं होता जो पहले से सार्वजनिक है या जिसे कानूनन बताना ज़रूरी है।",
  termination: (c) => [
    "कोई भी पक्ष लिखित रूप में यह अनुबंध समाप्त कर सकता है।",
    "अगर अनुबंध पहले समाप्त होता है, तो क्लाइंट उस तारीख तक किए गए सारे काम का भुगतान करेगा।" + (c.depositOn ? " अग्रिम भुगतान उस काम में समायोजित होगा और क्लाइंट द्वारा समाप्ति पर वापस नहीं किया जाएगा।" : ""),
    c.protective ? "अगर काम शुरू होने के बाद क्लाइंट बिना उचित कारण प्रोजेक्ट समाप्त करता है, तो बचे शुल्क का 25% रद्द करने का शुल्क भी देय होगा।" : "",
    "अगर एक पक्ष अनुबंध का गंभीर उल्लंघन करता है और लिखित सूचना के 14 दिनों के भीतर उसे ठीक नहीं करता, तो दूसरा पक्ष तुरंत अनुबंध समाप्त कर सकता है।",
  ].filter(Boolean).join("\n\n"),
  liability: () => "फ्रीलांसर पेशेवर सावधानी के साथ काम करेगा।\n\nइस अनुबंध के तहत फ्रीलांसर का कुल दायित्व चुकाए गए शुल्क तक सीमित है, जानबूझकर या घोर लापरवाही से हुए नुकसान को छोड़कर। कोई भी पक्ष मुनाफ़े के नुकसान जैसी अप्रत्यक्ष हानि के लिए ज़िम्मेदार नहीं है।",
  general: (c) => `यह अनुबंध ${c.lawCountry} के कानून के अधीन है।\n\nयह इस प्रोजेक्ट के लिए दोनों पक्षों का पूरा समझौता है। बदलाव केवल लिखित रूप में मान्य हैं; ईमेल पर्याप्त है। अगर कोई प्रावधान अमान्य है, तो बाकी लागू रहेंगे।\n\nफ्रीलांसर एक स्वतंत्र ठेकेदार के रूप में काम करता है, क्लाइंट के कर्मचारी के रूप में नहीं।`,
  clauses: {
    expenses: () => "यात्रा का समय और यात्रा खर्च शुल्क में शामिल नहीं हैं। ये वास्तविक लागत पर लिए जाएँगे, और केवल क्लाइंट की पहले से लिखित मंज़ूरी के बाद।",
    support: () => "डिलीवरी के 30 दिनों तक फ्रीलांसर डिलीवर किए गए काम की गलतियाँ मुफ़्त में ठीक करेगा। नई सुविधाएँ और बदलाव इसमें शामिल नहीं हैं।",
    rush: () => "अगर क्लाइंट तय तारीख से पहले डिलीवरी चाहता है, तो फ्रीलांसर संबंधित काम पर 25% का जल्दी-शुल्क ले सकता है, जो पहले लिखित में तय होगा।",
    killFee: () => "अगर काम शुरू होने के बाद क्लाइंट प्रोजेक्ट रद्द करता है, तो वह किए गए काम का भुगतान और बचे शुल्क का 25% रद्द करने का शुल्क देगा।",
    forceMajeure: () => "कोई भी पक्ष अपने उचित नियंत्रण से बाहर की घटनाओं, जैसे गंभीर बीमारी, प्राकृतिक आपदा या बड़ी तकनीकी खराबी, से हुई देरी के लिए ज़िम्मेदार नहीं है। प्रभावित पक्ष दूसरे को तुरंत सूचित करेगा।",
    subcontract: () => "फ्रीलांसर काम के कुछ हिस्सों के लिए उप-ठेकेदार रख सकता है। उनके काम और गोपनीयता की ज़िम्मेदारी फ्रीलांसर की रहेगी।",
  },
  email: (c) => ({
    subject: `हमारे प्रोजेक्ट का अनुबंध – ${c.freelancerShort}`,
    body: `नमस्ते ${c.client},\n\nअच्छी बातचीत के लिए धन्यवाद। प्रोजेक्ट का अनुबंध साथ में है।\n\nसंक्षेप में: ${c.priceLine}${c.depositOn ? `, काम शुरू होने से पहले ${c.deposit}% अग्रिम` : ""}, डिलीवरी ${c.deadline} तक।\n\nकृपया इसे देखकर हस्ताक्षर करके वापस भेजें। कुछ भी स्पष्ट न हो तो बस इस ईमेल का जवाब दें।\n\nधन्यवाद,\n${c.freelancerShort}`,
  }),
  summary: (c) => [
    `क्या: ${c.scopeShort}`,
    `कीमत: ${c.priceLine}`,
    c.depositOn ? `अग्रिम: काम शुरू होने से पहले ${c.deposit}%` : "कोई अग्रिम भुगतान नहीं",
    `समय: ${c.start} से ${c.deadline} तक`,
    `संशोधन: ${c.revisions} राउंड शामिल, अतिरिक्त का शुल्क लगेगा`,
    { afterPayment: "स्वामित्व: पूरे भुगतान के बाद क्लाइंट का", onDelivery: "स्वामित्व: डिलीवरी पर क्लाइंट का", license: "स्वामित्व: फ्रीलांसर के पास, क्लाइंट को लाइसेंस" }[c.ip],
  ],
  priceLine: (c) => (c.model === "hourly" ? `${c.price} प्रति घंटा` : `कुल ${c.price}`),
};

const LANGS = { English: en, Deutsch: de, "中文": zh, "Русский": ru, "हिन्दी": hi };
export const SECTION_ORDER = ["parties", "scope", "timeline", "payment", "revisions", "ip", "confidentiality", "termination", "liability", "general"];

/* --------------------------------------------------------------- engine */

function context(b, p, L, locale) {
  const money = (n) => {
    try { return new Intl.NumberFormat(locale, { style: "currency", currency: b.currency, maximumFractionDigits: 2 }).format(n); }
    catch { return `${n} ${b.currency}`; }
  };
  const date = (iso) => {
    if (!iso) return L.ph.date;
    try { return new Date(`${iso}T12:00:00`).toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric" }); }
    catch { return iso; }
  };
  const priceNum = b.price === "" || b.price == null ? null : Number(b.price);
  const hasPrice = priceNum != null && priceNum > 0;
  const deposit = Math.max(0, Math.min(100, Number(b.deposit) || 0));
  // The seller's own words for the work: lines or "; " become a list.
  const parts = String(b.scope || "").split(/\n+|;\s+/).map((s) => s.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean);
  const scopeText = parts.length > 1 ? list(parts) : parts[0] || "";
  const firstSentence = (parts[0] || "").split(/(?<=[.!?。！？])\s*/)[0];
  const milestoneLines = b.model === "milestones"
    ? (String(b.milestones || "").split(/\n+/).map((s) => s.trim()).filter(Boolean).length
      ? list(String(b.milestones).split(/\n+/).map((s) => s.trim()).filter(Boolean))
      : list([L.ph.milestones]))
    : "";
  const c = {
    freelancer: p.name || L.ph.name,
    freelancerShort: p.name || L.ph.name,
    role: p.role || "",
    email: p.email || "",
    fAddr: L.ph.fAddr,
    cAddr: L.ph.cAddr,
    fCountry: p.country || L.ph.country,
    cCountry: b.clientCountry || L.ph.country,
    lawCountry: p.country || L.ph.country,
    client: b.clientName,
    scopeText,
    scopeShort: firstSentence.length > 140 ? `${firstSentence.slice(0, 137)}…` : firstSentence,
    model: b.model,
    price: hasPrice ? money(priceNum) : L.ph.price,
    deposit,
    depositOn: deposit > 0,
    depositAmount: hasPrice && b.model !== "hourly" && deposit > 0 ? money(Math.round(priceNum * deposit) / 100) : "",
    estimate: L.ph.estimate,
    due: Number(p.dueDays) > 0 ? Number(p.dueDays) : 14,
    late: p.lateFee ? Number(p.lateFee) : 0,
    revisions: Math.max(0, Number(b.revisions) || 0),
    start: date(b.start),
    deadline: date(b.deadline),
    milestoneLines,
    ip: b.ip in { afterPayment: 1, onDelivery: 1, license: 1 } ? b.ip : "afterPayment",
    protective: b.tone === "protective",
  };
  c.priceLine = L.priceLine(c);
  return c;
}

/** One optional clause as a section (heading without number). */
export function clauseSection(id, docLang) {
  const L = LANGS[docLang];
  if (!L || !L.clauses[id]) return null;
  return { id: `clause-${id}`, heading: L.head[id], body: L.clauses[id]() };
}

/** Heading of an optional clause, for the "Add a clause" menu. */
export const clauseName = (id, docLang) => (LANGS[docLang] || en).head[id];

/**
 * The whole contract, email and summary for a brief, built locally.
 * clauses: ids from CLAUSES to add before the general terms.
 */
export function buildLocal(b, p, clauses = []) {
  const L = LANGS[b.docLang];
  if (!L) return null;
  const c = context(b, p, L, LOCAL_LANGS[b.docLang]);
  const sections = SECTION_ORDER.map((id) => ({ id, heading: L.head[id], body: L[id](c) }));
  const extra = clauses.map((id) => clauseSection(id, b.docLang)).filter(Boolean);
  sections.splice(sections.length - 1, 0, ...extra);
  return {
    title: L.title,
    sections: number(sections),
    email: L.email(c),
    summary: L.summary(c).filter(Boolean),
  };
}

/** Number headings 1., 2., … (keeps the heading text after an old number). */
export function number(sections) {
  return sections.map((s, i) => ({ ...s, heading: `${i + 1}. ${String(s.heading).replace(/^\s*\d+[.)]\s*/, "")}` }));
}
