import "./config/env";
import app from "./app";
import { env } from "./config/env";

const PORT = parseInt(env.PORT);

app.listen(PORT, () => {
  console.log(`server jalan di http://localhost:${PORT}`);
});
