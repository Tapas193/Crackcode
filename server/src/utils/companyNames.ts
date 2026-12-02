// Curated company names and category mappings

export interface CompanyMeta {
  name: string;
  category: 'FAANG' | 'Product' | 'Finance' | 'Indian Tech' | 'IT Services';
}

export const KNOWN_COMPANIES: Record<string, CompanyMeta> = {
  // FAANG & Big Tech
  google: { name: 'Google', category: 'FAANG' },
  amazon: { name: 'Amazon', category: 'FAANG' },
  meta: { name: 'Meta', category: 'FAANG' },
  facebook: { name: 'Meta', category: 'FAANG' },
  microsoft: { name: 'Microsoft', category: 'FAANG' },
  apple: { name: 'Apple', category: 'FAANG' },
  netflix: { name: 'Netflix', category: 'FAANG' },

  // Finance & Quant
  bloomberg: { name: 'Bloomberg', category: 'Finance' },
  'goldman-sachs': { name: 'Goldman Sachs', category: 'Finance' },
  'morgan-stanley': { name: 'Morgan Stanley', category: 'Finance' },
  jpmorgan: { name: 'JPMorgan Chase', category: 'Finance' },
  'jp-morgan': { name: 'JPMorgan Chase', category: 'Finance' },
  'de-shaw': { name: 'D.E. Shaw', category: 'Finance' },
  'akuna-capital': { name: 'Akuna Capital', category: 'Finance' },
  citadel: { name: 'Citadel', category: 'Finance' },
  'two-sigma': { name: 'Two Sigma', category: 'Finance' },
  'jane-street': { name: 'Jane Street', category: 'Finance' },
  worldquant: { name: 'WorldQuant', category: 'Finance' },
  barclays: { name: 'Barclays', category: 'Finance' },
  visa: { name: 'Visa', category: 'Finance' },
  mastercard: { name: 'Mastercard', category: 'Finance' },
  paypal: { name: 'PayPal', category: 'Finance' },
  square: { name: 'Block / Square', category: 'Finance' },
  stripe: { name: 'Stripe', category: 'Finance' },
  'bank-of-america': { name: 'Bank of America', category: 'Finance' },
  'wells-fargo': { name: 'Wells Fargo', category: 'Finance' },
  citigroup: { name: 'Citigroup', category: 'Finance' },
  ubs: { name: 'UBS', category: 'Finance' },
  'credit-suisse': { name: 'Credit Suisse', category: 'Finance' },
  fidelity: { name: 'Fidelity Investments', category: 'Finance' },
  blackrock: { name: 'BlackRock', category: 'Finance' },
  'capital-one': { name: 'Capital One', category: 'Finance' },
  'deutsche-bank': { name: 'Deutsche Bank', category: 'Finance' },

  // Product Giants
  uber: { name: 'Uber', category: 'Product' },
  airbnb: { name: 'Airbnb', category: 'Product' },
  tiktok: { name: 'TikTok / ByteDance', category: 'Product' },
  bytedance: { name: 'ByteDance', category: 'Product' },
  oracle: { name: 'Oracle', category: 'Product' },
  salesforce: { name: 'Salesforce', category: 'Product' },
  adobe: { name: 'Adobe', category: 'Product' },
  atlassian: { name: 'Atlassian', category: 'Product' },
  linkedin: { name: 'LinkedIn', category: 'Product' },
  twitter: { name: 'X / Twitter', category: 'Product' },
  spotify: { name: 'Spotify', category: 'Product' },
  snapchat: { name: 'Snap', category: 'Product' },
  snap: { name: 'Snap', category: 'Product' },
  pinterest: { name: 'Pinterest', category: 'Product' },
  lyft: { name: 'Lyft', category: 'Product' },
  'walmart-labs': { name: 'Walmart Labs', category: 'Product' },
  walmart: { name: 'Walmart', category: 'Product' },
  snowflake: { name: 'Snowflake', category: 'Product' },
  databricks: { name: 'Databricks', category: 'Product' },
  palantir: { name: 'Palantir', category: 'Product' },
  intuit: { name: 'Intuit', category: 'Product' },
  zoom: { name: 'Zoom', category: 'Product' },
  dropbox: { name: 'Dropbox', category: 'Product' },
  box: { name: 'Box', category: 'Product' },
  ebay: { name: 'eBay', category: 'Product' },
  expedia: { name: 'Expedia Group', category: 'Product' },
  booking: { name: 'Booking.com', category: 'Product' },
  cisco: { name: 'Cisco', category: 'Product' },
  intel: { name: 'Intel', category: 'Product' },
  amd: { name: 'AMD', category: 'Product' },
  nvidia: { name: 'NVIDIA', category: 'Product' },
  qualcomm: { name: 'Qualcomm', category: 'Product' },
  vmware: { name: 'VMware', category: 'Product' },
  'service-now': { name: 'ServiceNow', category: 'Product' },
  servicenow: { name: 'ServiceNow', category: 'Product' },
  twilio: { name: 'Twilio', category: 'Product' },
  workday: { name: 'Workday', category: 'Product' },
  hubspot: { name: 'HubSpot', category: 'Product' },
  splunk: { name: 'Splunk', category: 'Product' },
  shopify: { name: 'Shopify', category: 'Product' },
  roblox: { name: 'Roblox', category: 'Product' },
  'door-dash': { name: 'DoorDash', category: 'Product' },
  doordash: { name: 'DoorDash', category: 'Product' },
  instacart: { name: 'Instacart', category: 'Product' },
  robinhood: { name: 'Robinhood', category: 'Product' },
  coinbase: { name: 'Coinbase', category: 'Product' },
  yelp: { name: 'Yelp', category: 'Product' },
  asana: { name: 'Asana', category: 'Product' },

  // Indian Tech & Startups
  flipkart: { name: 'Flipkart', category: 'Indian Tech' },
  swiggy: { name: 'Swiggy', category: 'Indian Tech' },
  zomato: { name: 'Zomato', category: 'Indian Tech' },
  razorpay: { name: 'Razorpay', category: 'Indian Tech' },
  phonepe: { name: 'PhonePe', category: 'Indian Tech' },
  paytm: { name: 'Paytm', category: 'Indian Tech' },
  cred: { name: 'CRED', category: 'Indian Tech' },
  meesho: { name: 'Meesho', category: 'Indian Tech' },
  zepto: { name: 'Zepto', category: 'Indian Tech' },
  ola: { name: 'Ola', category: 'Indian Tech' },
  zoho: { name: 'Zoho', category: 'Indian Tech' },
  freshworks: { name: 'Freshworks', category: 'Indian Tech' },
  inmobi: { name: 'InMobi', category: 'Indian Tech' },
  jio: { name: 'Reliance Jio', category: 'Indian Tech' },
  zerodha: { name: 'Zerodha', category: 'Indian Tech' },
  'urban-company': { name: 'Urban Company', category: 'Indian Tech' },
  unacademy: { name: 'Unacademy', category: 'Indian Tech' },
  byjus: { name: "BYJU'S", category: 'Indian Tech' },
  dream11: { name: 'Dream11', category: 'Indian Tech' },
  nykaa: { name: 'Nykaa', category: 'Indian Tech' },
  makemytrip: { name: 'MakeMyTrip', category: 'Indian Tech' },
  curefit: { name: 'cure.fit / Cult', category: 'Indian Tech' },
  sharechat: { name: 'ShareChat', category: 'Indian Tech' },
  zeta: { name: 'Zeta', category: 'Indian Tech' },
  'zeta-suite': { name: 'Zeta Suite', category: 'Indian Tech' },
  acko: { name: 'Acko', category: 'Indian Tech' },
  postman: { name: 'Postman', category: 'Indian Tech' },
  browserstack: { name: 'BrowserStack', category: 'Indian Tech' },

  // Enterprise & IT Services
  tcs: { name: 'Tata Consultancy Services (TCS)', category: 'IT Services' },
  infosys: { name: 'Infosys', category: 'IT Services' },
  wipro: { name: 'Wipro', category: 'IT Services' },
  accenture: { name: 'Accenture', category: 'IT Services' },
  cognizant: { name: 'Cognizant', category: 'IT Services' },
  hcl: { name: 'HCLTech', category: 'IT Services' },
  'tech-mahindra': { name: 'Tech Mahindra', category: 'IT Services' },
  capgemini: { name: 'Capgemini', category: 'IT Services' },
  mindtree: { name: 'LTIMindtree', category: 'IT Services' },
  ibm: { name: 'IBM', category: 'IT Services' }
};

export function formatCompanyName(slug: string): string {
  if (KNOWN_COMPANIES[slug]) {
    return KNOWN_COMPANIES[slug].name;
  }
  // Title-case fallback
  return slug
    .split(/[-_]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function getCompanyCategory(slug: string): string {
  if (KNOWN_COMPANIES[slug]) {
    return KNOWN_COMPANIES[slug].category;
  }
  return 'Product';
}
