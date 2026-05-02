# Logging Middleware

Reusable logging middleware module for the campus notifications frontend application.

## Usage

```typescript
import { Log } from "./logging_middleware";

await Log("frontend", "info", "api", "Your message here");
```

## API

### `Log(stack, level, package, message)`

POSTs a structured log entry to `http://20.207.122.201/evaluation-service/logs`.

| Parameter | Type | Allowed Values |
|-----------|------|----------------|
| `stack` | string | `"frontend"` |
| `level` | string | `"debug"`, `"info"`, `"warn"`, `"error"`, `"fatal"` |
| `package` | string | `"api"`, `"component"`, `"hook"`, `"page"`, `"state"`, `"style"`, `"auth"`, `"config"`, `"middleware"`, `"utils"` |
| `message` | string | Any non-empty string |

All values must be **lowercase**. The function validates inputs and throws on invalid values.
