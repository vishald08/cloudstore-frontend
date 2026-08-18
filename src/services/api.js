import axios from 'axios';

const JAVA_API = 'http://localhost:8080/api';
const PYTHON_API = 'http://localhost:8000/api';

export const getProducts = () => axios.get(`${JAVA_API}/products`);
export const placeOrder = (orderData) => axios.post(`${JAVA_API}/orders`, orderData);
export const getAnalyticsDashboard = () => axios.get(`${PYTHON_API}/analytics/dashboard`);
export const getRecommendations = (productId) => axios.get(`${PYTHON_API}/analytics/recommendations/${productId}`);