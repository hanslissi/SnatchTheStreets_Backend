import axios from "axios";

const stravaAuthClient = axios.create({
  baseURL: 'https://www.strava.com/oauth',
  timeout: 2000
});

export const exchangeToken = (code: string) => {
  return stravaAuthClient.post('/token', {}, { params: {
    client_id: process.env.STRAVA_CLIENT_ID,
    client_secret: process.env.STRAVA_CLIENT_SECRET,
    grant_type: 'authorization_code',
    code: code
  }});
}