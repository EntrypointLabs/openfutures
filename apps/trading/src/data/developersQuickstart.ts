export const QUICKSTART_LANGUAGES = ["curl", "node", "python", "go", "rust"] as const;
export type QuickstartLanguage = (typeof QUICKSTART_LANGUAGES)[number];

/** Place-an-order request in each language. The key is shown masked; the copy action swaps in the real one. */
export function restSamples(market: string, maskedKey: string): Record<QuickstartLanguage, string> {
  return {
    curl: `curl https://api.ultrafinance.xyz/v1/orders \\
  -H "Authorization: Bearer ${maskedKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "market": "${market}",
    "side": "buy",
    "size": 250,
    "user": "usr_8f2k1x"
  }'`,
    node: `const res = await fetch("https://api.ultrafinance.xyz/v1/orders", {
  method: "POST",
  headers: {
    Authorization: "Bearer " + process.env.ULTRAFINANCE_SECRET_KEY,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    market: "${market}",
    side: "buy",
    size: 250,
    user: "usr_8f2k1x",
  }),
});

const order = await res.json();`,
    python: `import os
import requests

res = requests.post(
    "https://api.ultrafinance.xyz/v1/orders",
    headers={"Authorization": "Bearer " + os.environ["ULTRAFINANCE_SECRET_KEY"]},
    json={
        "market": "${market}",
        "side": "buy",
        "size": 250,
        "user": "usr_8f2k1x",
    },
)
order = res.json()`,
    go: `package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
)

func main() {
	body, _ := json.Marshal(map[string]any{
		"market": "${market}",
		"side":   "buy",
		"size":   250,
		"user":   "usr_8f2k1x",
	})

	req, _ := http.NewRequest("POST", "https://api.ultrafinance.xyz/v1/orders", bytes.NewReader(body))
	req.Header.Set("Authorization", "Bearer "+os.Getenv("ULTRAFINANCE_SECRET_KEY"))
	req.Header.Set("Content-Type", "application/json")

	res, err := http.DefaultClient.Do(req)
	if err != nil {
		log.Fatal(err)
	}
	defer res.Body.Close()

	var order map[string]any
	json.NewDecoder(res.Body).Decode(&order)
	fmt.Println(order["id"])
}`,
    rust: `use serde_json::{json, Value};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let key = std::env::var("ULTRAFINANCE_SECRET_KEY")?;

    let order: Value = reqwest::Client::new()
        .post("https://api.ultrafinance.xyz/v1/orders")
        .bearer_auth(key)
        .json(&json!({
            "market": "${market}",
            "side": "buy",
            "size": 250,
            "user": "usr_8f2k1x"
        }))
        .send()
        .await?
        .json()
        .await?;

    println!("{}", order["id"]);
    Ok(())
}`,
  };
}

/** Subscribe-to-the-stream snippet in each language. */
export function streamSamples(maskedKey: string): Record<QuickstartLanguage, string> {
  return {
    curl: `wscat -c wss://api.ultrafinance.xyz/v1/stream \\
  -H "Authorization: Bearer ${maskedKey}"

> {"type": "subscribe", "channels": ["orders", "positions"], "user": "usr_8f2k1x"}`,
    node: `import WebSocket from "ws";

const ws = new WebSocket("wss://api.ultrafinance.xyz/v1/stream", {
  headers: { Authorization: "Bearer " + process.env.ULTRAFINANCE_SECRET_KEY },
});

ws.on("open", () => {
  ws.send(JSON.stringify({
    type: "subscribe",
    channels: ["orders", "positions"],
    user: "usr_8f2k1x",
  }));
});

ws.on("message", (data) => console.log(JSON.parse(data)));`,
    python: `import asyncio
import json
import os
import websockets

async def main():
    headers = {"Authorization": "Bearer " + os.environ["ULTRAFINANCE_SECRET_KEY"]}
    async with websockets.connect(
        "wss://api.ultrafinance.xyz/v1/stream", additional_headers=headers
    ) as ws:
        await ws.send(json.dumps({
            "type": "subscribe",
            "channels": ["orders", "positions"],
            "user": "usr_8f2k1x",
        }))
        async for message in ws:
            print(json.loads(message))

asyncio.run(main())`,
    go: `package main

import (
	"log"
	"net/http"
	"os"

	"github.com/gorilla/websocket"
)

func main() {
	header := http.Header{"Authorization": {"Bearer " + os.Getenv("ULTRAFINANCE_SECRET_KEY")}}
	conn, _, err := websocket.DefaultDialer.Dial("wss://api.ultrafinance.xyz/v1/stream", header)
	if err != nil {
		log.Fatal(err)
	}
	defer conn.Close()

	conn.WriteJSON(map[string]any{
		"type":     "subscribe",
		"channels": []string{"orders", "positions"},
		"user":     "usr_8f2k1x",
	})

	for {
		var event map[string]any
		if err := conn.ReadJSON(&event); err != nil {
			log.Fatal(err)
		}
		log.Println(event["type"])
	}
}`,
    rust: `use futures_util::{SinkExt, StreamExt};
use tokio_tungstenite::connect_async;
use tokio_tungstenite::tungstenite::{client::IntoClientRequest, Message};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let key = std::env::var("ULTRAFINANCE_SECRET_KEY")?;
    let mut req = "wss://api.ultrafinance.xyz/v1/stream".into_client_request()?;
    req.headers_mut().insert("Authorization", format!("Bearer {key}").parse()?);

    let (mut ws, _) = connect_async(req).await?;
    let sub = serde_json::json!({
        "type": "subscribe",
        "channels": ["orders", "positions"],
        "user": "usr_8f2k1x"
    });
    ws.send(Message::text(sub.to_string())).await?;

    while let Some(msg) = ws.next().await {
        println!("{}", msg?);
    }
    Ok(())
}`,
  };
}
