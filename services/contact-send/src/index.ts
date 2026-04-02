import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses"
import { Logger } from "@aws-lambda-powertools/logger"
import type { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda"

const ses = new SESClient({})
const logger = new Logger({ serviceName: "contact-send" })

const TO_EMAIL = process.env.TO_EMAIL!
const FROM_EMAIL = process.env.FROM_EMAIL!

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST,OPTIONS",
}

interface ContactBody {
  name: string
  email: string
  phone?: string
  message: string
}

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers: CORS_HEADERS, body: "" }
  }

  try {
    const body: ContactBody = JSON.parse(event.body || "{}")

    if (!body.name || !body.email || !body.message) {
      return { statusCode: 400, headers: CORS_HEADERS, body: JSON.stringify({ error: "Campos obrigatórios: name, email, message" }) }
    }

    await ses.send(new SendEmailCommand({
      Source: FROM_EMAIL,
      Destination: { ToAddresses: [TO_EMAIL] },
      Message: {
        Subject: { Data: `[Site] Nova mensagem de ${body.name}` },
        Body: {
          Html: {
            Data: `
              <h2>Nova mensagem do site</h2>
              <p><strong>Nome:</strong> ${body.name}</p>
              <p><strong>Email:</strong> ${body.email}</p>
              <p><strong>Telefone:</strong> ${body.phone || "Não informado"}</p>
              <hr/>
              <p><strong>Mensagem:</strong></p>
              <p>${body.message}</p>
            `,
          },
        },
      },
    }))

    logger.info("Email sent", { name: body.name, email: body.email })
    return { statusCode: 200, headers: CORS_HEADERS, body: JSON.stringify({ success: true }) }
  } catch (err) {
    logger.error("Failed to send email", { error: err })
    return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: "Erro ao enviar mensagem" }) }
  }
}
