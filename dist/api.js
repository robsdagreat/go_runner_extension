// api.js — Go Playground execution client

const PLAYGROUND_URL = "https://play.golang.org/compile?version=2";

/**
 * Runs Go code via the official Go Playground API.
 * Returns { output, error, duration }
 */
export async function runGoCode(code) {
  const startTime = performance.now();

  try {
    const response = await fetch(PLAYGROUND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ body: code, version: "2" }),
    });

    if (!response.ok) {
      throw new Error(`Playground API error: ${response.status}`);
    }

    const data = await response.json();
    const duration = ((performance.now() - startTime) / 1000).toFixed(2);

    // Playground v2 response shape:
    // { Errors: "", Events: [{Message, Kind, Delay}] }
    if (data.Errors) {
      return {
        stdout: "",
        stderr: data.Errors,
        duration,
        success: false,
      };
    }

    const stdout = (data.Events || [])
      .filter((e) => e.Kind === "stdout")
      .map((e) => e.Message)
      .join("");

    const stderr = (data.Events || [])
      .filter((e) => e.Kind === "stderr")
      .map((e) => e.Message)
      .join("");

    return { stdout, stderr, duration, success: true };
  } catch (err) {
    const duration = ((performance.now() - startTime) / 1000).toFixed(2);
    return {
      stdout: "",
      stderr: err.message,
      duration,
      success: false,
    };
  }
}
