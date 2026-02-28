// Mock Supabase client to disable real connectivity and use local storage instead
const MOCK_USER_KEY = 'nexus_nodes_mock_user';
const MOCK_PROFILES_KEY = 'nexus_nodes_mock_profiles';
const MOCK_BILLING_KEY = 'nexus_nodes_mock_billing';
const MOCK_PLANS_KEY = 'nexus_nodes_mock_plans';
const MOCK_LANDING_KEY = 'nexus_nodes_mock_landing';
const MOCK_SOCIAL_KEY = 'nexus_nodes_mock_social';

const getMockUser = () => {
  const data = localStorage.getItem(MOCK_USER_KEY);
  return data ? JSON.parse(data) : null;
};

const setMockUser = (user: any) => {
  if (user) localStorage.setItem(MOCK_USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(MOCK_USER_KEY);
};

const getMockProfiles = () => {
  const data = localStorage.getItem(MOCK_PROFILES_KEY);
  return data ? JSON.parse(data) : [
    { id: 'mock-admin-id', email: 'admin@nexusnodes.com', role: 'admin', status: 'active' }
  ];
};

const setMockProfiles = (profiles: any[]) => {
  localStorage.setItem(MOCK_PROFILES_KEY, JSON.stringify(profiles));
};

const getMockPlans = () => {
  const data = localStorage.getItem(MOCK_PLANS_KEY);
  if (data) return JSON.parse(data);
  
  const initialPlans = [
    { id: '1', name: 'Dirt', price_monthly: 30, cpu: '1 CPU Core', ram: '3GB', disk: '5GB NVMe', image_url: 'https://picsum.photos/seed/dirt/400/300', billing_url: 'https://billing.nexusnodes.com/dirt' },
    { id: '2', name: 'Stone', price_monthly: 60, cpu: '2 CPU Cores', ram: '6GB', disk: '10GB NVMe', image_url: 'https://picsum.photos/seed/stone/400/300', billing_url: 'https://billing.nexusnodes.com/stone' },
    { id: '3', name: 'Iron', price_monthly: 120, cpu: '3 CPU Cores', ram: '12GB', disk: '20GB NVMe', image_url: 'https://picsum.photos/seed/iron/400/300', billing_url: 'https://billing.nexusnodes.com/iron' },
    { id: '4', name: 'Gold', price_monthly: 160, cpu: '4 CPU Cores', ram: '16GB', disk: '30GB NVMe', image_url: 'https://picsum.photos/seed/gold/400/300', billing_url: 'https://billing.nexusnodes.com/gold' },
    { id: '5', name: 'Diamond', price_monthly: 240, cpu: '6 CPU Cores', ram: '24GB', disk: '40GB NVMe', image_url: 'https://picsum.photos/seed/diamond/400/300', billing_url: 'https://billing.nexusnodes.com/diamond' },
    { id: '6', name: 'Netherite', price_monthly: 320, cpu: '8 CPU Cores', ram: '32GB', disk: '50GB NVMe', image_url: 'https://picsum.photos/seed/netherite/400/300', billing_url: 'https://billing.nexusnodes.com/netherite' }
  ];
  localStorage.setItem(MOCK_PLANS_KEY, JSON.stringify(initialPlans));
  return initialPlans;
};

const setMockPlans = (plans: any[]) => {
  localStorage.setItem(MOCK_PLANS_KEY, JSON.stringify(plans));
};

const getMockLanding = () => {
  const data = localStorage.getItem(MOCK_LANDING_KEY);
  const defaults = {
    hero_image: "https://picsum.photos/seed/minecraft-landscape/1920/1080?blur=2",
    character_image: "https://picsum.photos/seed/minecraft-character/800/800",
    hero_title: "Next-Gen Minecraft Hosting",
    hero_subtitle: "Powerful. Stable. Built for serious servers. Experience zero lag with our Ryzen 9™ powered infrastructure.",
    features_title: "Advanced Features",
    features_subtitle: "For Serious Owners.",
    why_choose_title: "Why Choose NexusNodes?",
    why_choose_subtitle: "We provide the hardware and network you need to build the next big Minecraft community.",
    cta_title: "Ready to Start Your Journey?",
    cta_subtitle: "Join NexusNodes today and build the Minecraft server of your dreams with the best hardware in the industry."
  };
  return data ? { ...defaults, ...JSON.parse(data) } : defaults;
};

const setMockLanding = (config: any) => {
  localStorage.setItem(MOCK_LANDING_KEY, JSON.stringify(config));
};

const getMockSocial = () => {
  const data = localStorage.getItem(MOCK_SOCIAL_KEY);
  const defaults = {
    discord: 'https://discord.gg/nexusnodes',
    twitter: 'https://twitter.com/nexusnodes',
    instagram: 'https://instagram.com/nexusnodes',
    youtube: 'https://youtube.com/nexusnodes',
    email: 'support@nexusnodes.com'
  };
  return data ? { ...defaults, ...JSON.parse(data) } : defaults;
};

const setMockSocial = (links: any) => {
  localStorage.setItem(MOCK_SOCIAL_KEY, JSON.stringify(links));
};

const getMockBilling = () => {
  const data = localStorage.getItem(MOCK_BILLING_KEY);
  return data ? JSON.parse(data) : [
    { id: '1', user_id: 'mock-user-id', plan_id: '1', amount: 30, status: 'purchased', created_at: new Date().toISOString() },
    { id: '2', user_id: 'mock-user-id', plan_id: '3', amount: 120, status: 'pending', created_at: new Date().toISOString() }
  ];
};

const setMockBilling = (billing: any[]) => {
  localStorage.setItem(MOCK_BILLING_KEY, JSON.stringify(billing));
};

const authListeners = new Set<(event: string, session: any) => void>();

const notifyAuthListeners = (event: string, session: any) => {
  authListeners.forEach(listener => listener(event, session));
};

export const supabase: any = {
  auth: {
    getSession: async () => {
      const user = getMockUser();
      return { data: { session: user ? { user } : null }, error: null };
    },
    onAuthStateChange: (callback: any) => {
      authListeners.add(callback);
      
      // Initial call with current state
      const user = getMockUser();
      callback(user ? 'SIGNED_IN' : 'SIGNED_OUT', user ? { user } : null);

      const handleStorage = (e: StorageEvent) => {
        if (e.key === MOCK_USER_KEY) {
          const user = getMockUser();
          callback(user ? 'SIGNED_IN' : 'SIGNED_OUT', user ? { user } : null);
        }
      };
      window.addEventListener('storage', handleStorage);
      return { data: { subscription: { unsubscribe: () => {
        authListeners.delete(callback);
        window.removeEventListener('storage', handleStorage);
      } } } };
    },
    signInWithPassword: async ({ email, password }: any) => {
      const user = { id: email === 'admin@nexusnodes.com' ? 'mock-admin-id' : 'mock-user-id', email, user_metadata: { full_name: 'Mock User' } };
      setMockUser(user);
      const profiles = getMockProfiles();
      if (!profiles.find((p: any) => p.email === email)) {
        profiles.push({ id: user.id, email, role: email.includes('admin') ? 'admin' : 'user', status: 'active' });
        setMockProfiles(profiles);
      }
      notifyAuthListeners('SIGNED_IN', { user });
      return { data: { user }, error: null };
    },
    signUp: async ({ email, password, options }: any) => {
      const user = { id: `mock-user-${Date.now()}`, email, user_metadata: options?.data || {} };
      setMockUser(user);
      const profiles = getMockProfiles();
      profiles.push({ id: user.id, email, role: 'user', status: 'active', ...options?.data });
      setMockProfiles(profiles);
      notifyAuthListeners('SIGNED_IN', { user });
      return { data: { user }, error: null };
    },
    signOut: async () => {
      setMockUser(null);
      notifyAuthListeners('SIGNED_OUT', null);
      return { error: null };
    }
  },
  from: (table: string) => ({
    select: (query: string) => ({
      eq: (col: string, val: any) => ({
        single: async () => {
          if (table === 'profiles') {
            const profile = getMockProfiles().find((p: any) => p[col] === val);
            return { data: profile || null, error: profile ? null : { message: 'Not found' } };
          }
          return { data: null, error: null };
        },
        order: () => ({
          async then(resolve: any) {
            if (table === 'billing') {
              const billing = getMockBilling().filter((b: any) => b[col] === val);
              resolve({ data: billing, error: null });
            } else {
              resolve({ data: [], error: null });
            }
          }
        }),
        async then(resolve: any) {
          resolve({ data: [], error: null });
        }
      }),
      order: () => ({
        async then(resolve: any) {
          if (table === 'billing') {
            const billing = getMockBilling().map(b => ({
              ...b,
              profiles: getMockProfiles().find(p => p.id === b.user_id)
            }));
            resolve({ data: billing, error: null });
          } else {
            resolve({ data: [], error: null });
          }
        }
      }),
      async then(resolve: any) {
        if (table === 'plans') {
          resolve({ data: getMockPlans(), error: null });
        } else if (table === 'profiles') {
          resolve({ data: getMockProfiles(), error: null });
        } else if (table === 'billing') {
          resolve({ data: getMockBilling(), error: null });
        } else if (table === 'landing_config') {
          resolve({ data: getMockLanding(), error: null });
        } else if (table === 'social_links') {
          resolve({ data: getMockSocial(), error: null });
        } else {
          resolve({ data: [], error: null });
        }
      }
    }),
    insert: (data: any) => ({
      async then(resolve: any) {
        if (table === 'profiles') {
          const profiles = getMockProfiles();
          profiles.push(...data);
          setMockProfiles(profiles);
        } else if (table === 'billing') {
          const billing = getMockBilling();
          billing.push(...data.map((d: any) => ({ ...d, id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString() })));
          setMockBilling(billing);
        } else if (table === 'plans') {
          const plans = getMockPlans();
          plans.push(...data.map((d: any) => ({ ...d, id: Math.random().toString(36).substr(2, 9) })));
          setMockPlans(plans);
        }
        resolve({ error: null });
      }
    }),
    update: (data: any) => ({
      eq: (col: string, val: any) => ({
        async then(resolve: any) {
          if (table === 'billing') {
            const billing = getMockBilling();
            const index = billing.findIndex((b: any) => b[col] === val);
            if (index !== -1) {
              billing[index] = { ...billing[index], ...data };
              setMockBilling(billing);
            }
          } else if (table === 'plans') {
            const plans = getMockPlans();
            const index = plans.findIndex((p: any) => p[col] === val);
            if (index !== -1) {
              plans[index] = { ...plans[index], ...data };
              setMockPlans(plans);
            }
          } else if (table === 'profiles') {
            const profiles = getMockProfiles();
            const index = profiles.findIndex((p: any) => p[col] === val);
            if (index !== -1) {
              profiles[index] = { ...profiles[index], ...data };
              setMockProfiles(profiles);
            }
          }
          resolve({ error: null });
        }
      }),
      async then(resolve: any) {
        if (table === 'landing_config') {
          const config = getMockLanding();
          const newConfig = { ...config, ...data };
          setMockLanding(newConfig);
        } else if (table === 'social_links') {
          const links = getMockSocial();
          const newLinks = { ...links, ...data };
          setMockSocial(newLinks);
        }
        resolve({ error: null });
      }
    }),
    delete: () => ({
      eq: (col: string, val: any) => ({
        async then(resolve: any) {
          if (table === 'plans') {
            const plans = getMockPlans();
            const filtered = plans.filter((p: any) => p[col] !== val);
            setMockPlans(filtered);
          }
          resolve({ error: null });
        }
      })
    })
  })
};

