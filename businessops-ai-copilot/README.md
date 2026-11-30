# BusinessOps AI Copilot

A portfolio web application demonstrating management controlling, business intelligence, AI-assisted analysis and Microsoft Power Automate workflow integration.

## Included features

- Executive KPI dashboard with illustrative financial and operational indicators.
- Actual-vs-budget cost-centre analysis and variance classification.
- AI Copilot chat:
  - Local demo responses work without credentials.
  - Live generative AI is enabled through the included Node.js server and an OpenAI API key.
  - The server sends the question and dashboard context to the OpenAI Responses API.
- Power Automate workflow trigger:
  - Workflow request form for cost variance alerts, management reporting, approvals and data-quality exceptions.
  - Server-side webhook forwarding to a Power Automate HTTP-trigger flow.
- CSV file preview and sample CSV export.
- Responsive interface for desktop and mobile.

## Run locally

Requirements: Node.js 18 or later.

```bash
npm install
```

Copy `.env.example` to `.env`, then configure the environment variables:

```env
OPENAI_API_KEY=your_api_key
OPENAI_MODEL=gpt-4.1-mini
POWER_AUTOMATE_WEBHOOK_URL=your_power_automate_trigger_url
PORT=3000
```

Start the app:

```bash
npm start
```

Open http://localhost:3000.

**Security:** Keep `.env` private. Do not publish API keys or webhook URLs in client-side HTML or a public GitHub repository. Use a secret manager and authentication/rate limiting before any production deployment.

## Power Automate implementation

Create an Automated cloud flow:

1. Select the trigger **When an HTTP request is received**.
2. Use this sample JSON schema:

```json
{
  "type": "object",
  "properties": {
    "source": {"type": "string"},
    "eventType": {"type": "string"},
    "priority": {"type": "string"},
    "department": {"type": "string"},
    "reference": {"type": "string"},
    "message": {"type": "string"},
    "createdAt": {"type": "string"}
  }
}
```

3. Add a **Switch** action on `eventType`.
4. Create cases:
   - `variance_alert`: post a Teams message or send an email to the department owner.
   - `management_report`: create a task or notify the controlling team to prepare the monthly pack.
   - `action_approval`: use **Start and wait for an approval**.
   - `data_quality`: notify the data owner and create an exception task.
5. Add a response action returning HTTP 200 and a short status message.
6. Save the flow, copy its HTTP POST URL and set it as `POWER_AUTOMATE_WEBHOOK_URL` in `.env`.
7. Test using non-confidential sample data.

The exact trigger availability and URL format depend on the Power Automate tenant, licensing and administrator policy. Protect the endpoint; possession of the trigger URL may grant the ability to invoke the flow.

## Suggested flow outline

```text
BusinessOps web app
       |
       | POST /api/automation
       v
Node.js server (secret kept server-side)
       |
       | HTTPS POST
       v
Power Automate HTTP trigger
       |
       +--> Switch by eventType
       |       +--> Variance alert --> Teams / Outlook
       |       +--> Report request --> Task / notification
       |       +--> Action approval --> Manager approval
       |       +--> Data exception --> Data owner notification
       |
       v
HTTP response --> app activity log
```

## Data model

The sample cost-centre CSV uses:

`cost_centre,owner,actual,budget,period`

Example row:

`Production,Operations,640000,600000,2026-11`

The current browser CSV function previews the file locally; it does not persist the uploaded file or automatically replace the demo dataset. A next development step would be a validated backend import, database storage, user authentication and a governed KPI semantic layer.

## Portfolio / confidentiality note

All dashboard numbers, company examples and trends are illustrative. They are not actual employer data or claims of achieved savings. Do not upload confidential company information. Validate KPI definitions, calculation logic, recommendations and approvals with responsible Finance stakeholders before operational use.

## Suggested portfolio description

**BusinessOps AI Copilot — AI-powered Controlling & Workflow Automation**

Designed a responsive business intelligence application combining KPI monitoring, actual-vs-budget variance analysis, AI-assisted management commentary and Power Automate workflow orchestration. Implemented a server-side AI integration pattern and webhook-based automation architecture for alerts, approvals and reporting follow-up. Technologies: HTML, CSS, JavaScript, Node.js, OpenAI API, Microsoft Power Automate, Chart.js.
