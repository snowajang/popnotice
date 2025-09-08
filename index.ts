import express, { type Express, type Response, type Request, type NextFunction } from "express";

type UpdateStatusRequestData = {
  personalID: number;
  status: number;
};

type UpdateStatusRequest = {
  data: UpdateStatusRequestData[];
  numOfRecords: number;
};

// For demo external store purposes only, Replace with database or external store
let accessKeyStore: string = "";

// Create API from express framework, Learn more https://expressjs.com/
const app: Express = express();

const acceptedUserAgentPrefix: string = "Update Status/";

// TODO: Change to your API key from update status admin
const acceptedAPIKeyExample: string = "3d6a9d3b37b0b845904e043340fdb240";

// TODO: Implement this to your algorithm for create password randomly and securely
function generateRandomPassword(): string {
  return "randomly"; // FIXME: Change to your logic
}

// Created access key as base64(apiKey:randomly) use for basic authentication
function createAccessKey(): string {
  const apiKeyExample: string = acceptedAPIKeyExample;
  const passwordExample: string = generateRandomPassword();

  return Buffer.from(`${apiKeyExample}:${passwordExample}`, "utf-8").toBase64();
};

// TODO: Implement logic to store accessKey to external
function saveAccessKey(accessKey: string): boolean {
  accessKeyStore = accessKey;

  return true;
}

// TODO: Implement check for accessKey has in external storage
function hasAccessKeyInDataStore(accessKey: string): boolean {
  return accessKey === accessKeyStore;
}

// TODO: Implement delete accessKey from external storage
function deleteAccessKey(): void {
  accessKeyStore = "";
}

function validateUserAgentMiddleware(req: Request, res: Response, next: NextFunction): void {
  // Check if user agent header not present
  if (req.headers["user-agent"] === undefined) {
    console.log("Missing User Agent header");

    res.status(400).json({
      info: "Bad Request"
    });

    return;
  }

  const userAgent: string = req.headers["user-agent"];

  // Check if user agent header isn't matches with accepted user agent
  if (!userAgent.startsWith(acceptedUserAgentPrefix)) {
    console.log("Invalid User Agent header:", userAgent);

    res.status(401).json({
      info: "Unauthorized"
    });

    return;
  }

  // Call next to pass control to the next middleware
  next();
}

function validateAPIKeyMiddleware(req: Request, res: Response, next: NextFunction): void {
  // Check if API key not present
  if (req.headers["x-api-key"] === undefined) {
    console.log("Missing User Agent header");

    res.status(400).json({
      info: "Bad Request"
    });

    return;
  }

  const apiKey: string = req.headers["x-api-key"];

  // Check if API key is matches with accepted API key
  if (apiKey !== acceptedAPIKeyExample) {
    console.log("Invalid API Key:", apiKey);

    res.status(401).json({
      info: "Unauthorized"
    });

    return;
  }

  next();
}

function validateAccessKey(req: Request, res: Response, next: NextFunction): void {
  // Check if authorization header isn't present
  if (req.headers["authorization"] === undefined) {
    console.log("Missing authorization header");

    res.status(400).json({
      info: "Bad Request"
    });

    return;
  }

  const authentication: string = req.headers["authorization"];

  // Check if authentication header not start with Basic
  if (!authentication.startsWith("Basic ")) {
    console.log("Prefix authorization header not statrt with `Basic `");

    res.status(400).json({
      info: "Bad Request"
    });

    return;
  }

  const accessKey: string = authentication.slice(6);

  // Check if accessKey not exist in external store
  if (!hasAccessKeyInDataStore(accessKey)) {
    console.log("Invalid AccessKey");

    res.status(401).json({
      info: "Unauthorized"
    });

    return;
  }

  // AccessKey is one time used
  deleteAccessKey();

  next();
}

// Generate accessKey for request authentication from external
function generateAccessKey(req: Request, res: Response): void {
  const accessKey: string = createAccessKey();

  saveAccessKey(accessKey);

  // Response status 200 with accessKey
  res.status(200).json({
    accessKey
  });

  return;
};

// Recieve data and process as your requirement
function receiveData(req: Request, res: Response): void {
  // Data receive from request body
  const updateStatusRequest: UpdateStatusRequest = req.body;

  console.log("Received from update status request:", updateStatusRequest);

  // Response status 204
  res.status(204).end();

  return;
};

// Middleware to automatically parse incoming JSON request bodies, It makes JSON data available as a JavaScript object in request body
app.use(express.json());
// Custom middleware to check if the User-Agent and X-API-Key header in the request is valid
app.use(validateUserAgentMiddleware);
app.use(validateAPIKeyMiddleware);

// Express routing documents https://expressjs.com/en/guide/routing.html#routing
// Create 2 routes => 1: `/auth` purpose for authentication 2: `/` for receive data
app.post("/auth", generateAccessKey);
app.post("/", validateAccessKey, receiveData);

app.listen(3000, () => {
  console.log(`Server running on port: 3000`);
});
