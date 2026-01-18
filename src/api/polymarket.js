
import axios from "axios";

const BASE_URL = "https://data-api.polymarket.com";


export async function fetchTrades({ trader, limit = 100 }) {
  try {
    const params = {
      limit: Math.min(limit, 500), 
    };

    if (trader) {
      params.trader = trader.toLowerCase();
    }

    console.log(`Fetching trades for ${trader || "any"} | limit=${params.limit}`);

    const response = await axios.get(`${BASE_URL}/trades`, {
      params,
      timeout: 12000,
      headers: {
        Accept: "application/json",
      },
    });

    const data = response.data || [];
    console.log(`Received ${data.length} trades`);

    return data;
  } catch (error) {
    console.error("Error fetching trades:", error.message);
    if (error.response) {
      console.error("Response status:", error.response.status);
      console.error("Response data:", error.response.data);
    }
    return []; 
  }
}


export async function fetchPositions({ user, limit = 100 }) {
  try {
    const params = {
      limit: Math.min(limit, 500),
    };

    if (user) {
      params.user = user.toLowerCase();
    }

    console.log(`Fetching positions for ${user || "any"} | limit=${params.limit}`);

    const response = await axios.get(`${BASE_URL}/positions`, {
      params,
      timeout: 12000,
      headers: {
        Accept: "application/json",
      },
    });

    const data = response.data || [];
    console.log(`Received ${data.length} positions`);

    return data;
  } catch (error) {
    console.error("Error fetching positions:", error.message);
    if (error.response) {
      console.error("Response status:", error.response.status);
      console.error("Response data:", error.response.data);
    }
    return []; 
  }
}