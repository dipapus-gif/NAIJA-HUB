export const AIRTIME: Record<string, string> = { mtn: "MTN", airtel: "Airtel", glo: "Glo", etisalat: "9mobile" };
export const DATA: Record<string, string> = { "mtn-data": "MTN", "airtel-data": "Airtel", "glo-data": "Glo", "etisalat-data": "9mobile" };
export const DISCOS: Record<string, string> = {
  "ikeja-electric": "Ikeja (IKEDC)", "eko-electric": "Eko (EKEDC)", "abuja-electric": "Abuja (AEDC)", "kano-electric": "Kano (KEDCO)",
  "portharcourt-electric": "Port Harcourt (PHED)", "jos-electric": "Jos (JED)", "ibadan-electric": "Ibadan (IBEDC)", "kaduna-electric": "Kaduna (KAEDCO)",
  "enugu-electric": "Enugu (EEDC)", "benin-electric": "Benin (BEDC)", "yola-electric": "Yola (YEDC)", "aba-electric": "Aba (APLE)",
};


export const TV: Record<string, string> = { dstv: "DStv", gotv: "GOtv", startimes: "StarTimes" };
export const INTERNET: Record<string, string> = { spectranet: "Spectranet", "smile-direct": "Smile" };
export const EDU: Record<string, string> = { jamb: "JAMB (UTME / Direct Entry PIN)", waec: "WAEC result checker PIN", "waec-registration": "WAEC registration PIN (private candidates)" };
/** Every service sold as a plan picked from a list (data bundles, TV bouquets, internet plans). */
export const PLANS: Record<string, string> = { ...DATA, ...TV, ...INTERNET, ...EDU };
/** Services where the customer's smartcard or account must be checked before paying. */
export const VERIFIABLE = new Set(["dstv", "gotv", "startimes", "smile-direct", "jamb"]);
