const BASE_URL = 'http://localhost:5000';

const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  // Create headers
  const headers = {};
  if (!options.isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const fetchOptions = {
    method: options.method || 'GET',
    headers: { ...headers, ...options.headers }
  };
  
  if (options.body) {
    fetchOptions.body = options.isFormData ? options.body : JSON.stringify(options.body);
  }
  
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, fetchOptions);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'An error occurred during communication.');
    }
    return data;
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error);
    throw error;
  }
};

export const api = {
  // Auth
  register: (userData) => request('/register', { method: 'POST', body: userData }),
  login: (credentials) => request('/login', { method: 'POST', body: credentials }),
  
  // Profile
  getProfile: () => request('/profile'),
  updateProfile: (profileData) => request('/profile', { method: 'PUT', body: profileData }),
  
  // Health Tracking
  logHealth: (trackData) => request('/health-track', { method: 'POST', body: trackData }),
  getHealthTracks: (limit = 7, date = null) => {
    let url = `/health-track?limit=${limit}`;
    if (date) url += `&date=${date}`;
    return request(url);
  },
  
  // AI Tools
  analyzeSymptoms: (symptomsData) => request('/analyze-symptoms', { method: 'POST', body: symptomsData }),
  healthChat: (message, history, chatId = null) => request('/health-chat', { 
    method: 'POST', 
    body: { message, history, chat_id: chatId } 
  }),
  generateDiet: (dietParams) => request('/generate-diet', { method: 'POST', body: dietParams }),
  analyzeReport: (file, model = 'google/gemini-2.5-flash') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('model', model);
    return request('/analyze-report', {
      method: 'POST',
      body: formData,
      isFormData: true
    });
  },
  
  // History
  getHistory: (type = null) => {
    let url = '/history';
    if (type) url += `?type=${type}`;
    return request(url);
  },
  deleteHistory: (id) => request(`/history/${id}`, { method: 'DELETE' })
};
