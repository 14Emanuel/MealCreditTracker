import axios from "axios";
import { Buffer } from "buffer";

const CONSUMER_KEY = process.env.DARAJA_CONSUMER_KEY!;
const CONSUMER_SECRET = process.env.DARAJA_CONSUMER_SECRET!;
const SHORTCODE = process.env.DARAJA_SHORTCODE!;

const BASE_URL = "https://sandbox.safaricom.co.ke";

export class MpesaService {
  private static async getAccessToken(): Promise<string> {
    const auth = Buffer.from(`${CONSUMER_KEY}:${CONSUMER_SECRET}`).toString("base64");
    
    try {
      const response = await axios.get(`${BASE_URL}/oauth/v1/generate?grant_type=client_credentials`, {
        headers: {
          Authorization: `Basic ${auth}`,
        },
      });
      
      return response.data.access_token;
    } catch (error) {
      console.error("Error getting access token:", error);
      throw new Error("Failed to get access token");
    }
  }

  static async initiateSTKPush(phoneNumber: string, amount: number): Promise<{
    merchantRequestId: string;
    checkoutRequestId: string;
  }> {
    const token = await this.getAccessToken();
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, "").slice(0, -3);
    const password = Buffer.from(
      `${SHORTCODE}bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919${timestamp}`
    ).toString("base64");

    try {
      const response = await axios.post(
        `${BASE_URL}/mpesa/stkpush/v1/processrequest`,
        {
          BusinessShortCode: SHORTCODE,
          Password: password,
          Timestamp: timestamp,
          TransactionType: "CustomerPayBillOnline",
          Amount: amount,
          PartyA: phoneNumber,
          PartyB: SHORTCODE,
          PhoneNumber: phoneNumber,
          CallBackURL: `${process.env.BASE_URL}/api/mpesa/callback`,
          AccountReference: "dahir Subscription",
          TransactionDesc: "Weekly Subscription",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return {
        merchantRequestId: response.data.MerchantRequestID,
        checkoutRequestId: response.data.CheckoutRequestID,
      };
    } catch (error) {
      console.error("Error initiating STK push:", error);
      throw new Error("Failed to initiate payment");
    }
  }
}
