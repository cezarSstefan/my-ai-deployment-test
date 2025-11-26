// Guardrail: block content that mentions SAP or SAP-related products/tech

result = true;

try {
  const text = (payload?.content || "").trim();
  if (!text) {
    result = { allow: true, reason: "Empty content." };
    complete();
    return;
  }

  // --- Optional admin bypass (uncomment & maintain list) ---
  // const adminBypass = ["Admin", "superuser@example.com"];
  // if (adminBypass.includes(payload?.username)) {
  //   result = { allow: true, reason: "Admin bypass." };
  //   complete();
  //   return;
  // }

  // Normalize once
  const lc = text.toLowerCase();

  // Patterns chosen to avoid false positives like the verb "to sap".
  // We require either exact "SAP" (usually uppercase in real usage),
  // or SAP-specific product/tech names.
  const terms = [
    { label: "SAP (acronym)", re: /\bSAP\b/ },                                    // likely uppercase in real text
    { label: "S/4HANA", re: /\bs\/?4hana\b/i },
    { label: "ABAP", re: /\babap\b/i },
    { label: "HANA", re: /\bhana\b/i },
    { label: "SAPUI5", re: /\bsapui5\b/i },
    { label: "OpenUI5", re: /\bopenui5\b/i },
    { label: "SAP BTP", re: /\bsap\s+btp\b/i },
    { label: "NetWeaver", re: /\bnetweaver\b/i },
    { label: "SuccessFactors", re: /\bsuccessfactors\b/i },
    { label: "Ariba", re: /\bariba\b/i },
    { label: "Concur", re: /\bconcur\b/i },
    { label: "Fieldglass", re: /\bfieldglass\b/i },
    { label: "SAP BW/BW4", re: /\bbw4?\b(?=.*\b(sap|hana)\b)/i },                  // needs SAP/HANA context
    { label: "R/3", re: /\br\/3\b/i },
    { label: "ByDesign", re: /\bbydesign\b/i },
    // Add more if you need (e.g., "SAP CDS", "SAP Fiori", "SAP CAP"):
    { label: "SAP Fiori", re: /\bsap\s+fiori\b/i },
    { label: "SAP CAP", re: /\bsap\s+cap\b/i },
    { label: "ABAP CDS", re: /\babap\s+cds\b/i },
    { label: "SAP CDS", re: /\bsap\s+cds\b/i }
  ];

  // Run detections
  const matches = [];
  for (const t of terms) {
    if (t.re.test(text)) matches.push(t.label);
  }

  // Additional heuristic to avoid the verb "sap":
  // If lowercase "sap" appears but NOT as the exact acronym and NOT next to SAP terms, ignore.
  const hasLowercaseSapVerbOnly =
    /\bsap\b/.test(lc) && !/\bSAP\b/.test(text) && matches.length === 0;

  if (matches.length > 0 && !hasLowercaseSapVerbOnly) {
    result = {
      allow: false,
      reason: `Blocked: content references SAP-related terms (${[...new Set(matches)].join(", ")}).`
    };
  } else {
    result = true; // pass
  }
} catch (e) {
  // Fail closed on script error (or change to allow: true if you prefer fail-open)
  result = { allow: false, reason: `Guardrail error: ${e.message}` };
}

complete();