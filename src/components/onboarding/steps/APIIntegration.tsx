import { useState } from "react";
import { Copy, Check, Key, Link2, Server, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface APIIntegrationProps {
  entityId: string;
  onComplete: (apiKey: string) => void;
}

export function APIIntegration({ entityId, onComplete }: APIIntegrationProps) {
  const { toast } = useToast();
  const [apiKey, setApiKey] = useState(`CBL-FX-${crypto.randomUUID().slice(0, 8).toUpperCase()}`);
  const [apiSecret] = useState(`sk_live_${crypto.randomUUID().replace(/-/g, "")}`);
  const [copied, setCopied] = useState<string | null>(null);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionTested, setConnectionTested] = useState(false);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
    toast({
      title: "Copied",
      description: `${label} copied to clipboard`,
    });
  };

  const testConnection = async () => {
    setIsTestingConnection(true);
    // Simulate API test
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsTestingConnection(false);
    setConnectionTested(true);
    onComplete(apiKey);
    toast({
      title: "Connection Successful",
      description: "API credentials verified with CBL Trading Hub",
    });
  };

  const endpoints = [
    { name: "Trading Hub API", url: "https://api.cbl.gov.lr/fx/v1/trade" },
    { name: "Rate Feed", url: "https://api.cbl.gov.lr/fx/v1/rates" },
    { name: "Compliance Reporting", url: "https://api.cbl.gov.lr/fx/v1/compliance" },
    { name: "Transaction Status", url: "https://api.cbl.gov.lr/fx/v1/transactions" },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-foreground">API Integration Setup</h2>
        <p className="text-sm text-muted-foreground">
          Configure your integration with the Centralized Trading Hub. These credentials 
          enable real-time buy/sell transaction execution at prevailing rates.
        </p>
      </div>

      {/* API Credentials */}
      <Card className="p-5 border-border bg-card space-y-4">
        <div className="flex items-center gap-2">
          <Key className="h-5 w-5 text-primary" />
          <h3 className="font-semibold text-foreground">API Credentials</h3>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>API Key</Label>
            <div className="flex gap-2">
              <Input
                value={apiKey}
                readOnly
                className="font-mono text-sm"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => copyToClipboard(apiKey, "API Key")}
              >
                {copied === "API Key" ? (
                  <Check className="h-4 w-4 text-success" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>API Secret</Label>
            <div className="flex gap-2">
              <Input
                value={apiSecret}
                type="password"
                readOnly
                className="font-mono text-sm"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => copyToClipboard(apiSecret, "API Secret")}
              >
                {copied === "API Secret" ? (
                  <Check className="h-4 w-4 text-success" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-warning">
              ⚠️ Store this secret securely. It will only be shown once.
            </p>
          </div>
        </div>
      </Card>

      {/* Webhook Configuration */}
      <Card className="p-5 border-border bg-card space-y-4">
        <div className="flex items-center gap-2">
          <Link2 className="h-5 w-5 text-primary" />
          <h3 className="font-semibold text-foreground">Webhook Configuration</h3>
        </div>

        <div className="space-y-2">
          <Label>Webhook Endpoint URL</Label>
          <Input
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="https://your-system.com/webhook/cbl"
          />
          <p className="text-xs text-muted-foreground">
            Transaction confirmations and compliance alerts will be sent to this endpoint.
          </p>
        </div>
      </Card>

      {/* API Endpoints */}
      <Card className="p-5 border-border bg-card space-y-4">
        <div className="flex items-center gap-2">
          <Server className="h-5 w-5 text-primary" />
          <h3 className="font-semibold text-foreground">CBL Trading Hub Endpoints</h3>
        </div>

        <div className="space-y-2">
          {endpoints.map((endpoint) => (
            <div
              key={endpoint.name}
              className="flex items-center justify-between p-3 rounded-lg bg-secondary/50"
            >
              <span className="text-sm text-foreground">{endpoint.name}</span>
              <code className="text-xs text-primary font-mono">{endpoint.url}</code>
            </div>
          ))}
        </div>
      </Card>

      {/* Test Connection */}
      <Button
        onClick={testConnection}
        disabled={isTestingConnection || connectionTested}
        variant={connectionTested ? "success" : "default"}
        className="w-full"
        size="lg"
      >
        {isTestingConnection ? (
          <>
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            Testing Connection...
          </>
        ) : connectionTested ? (
          <>
            <Check className="h-4 w-4 mr-2" />
            Connection Verified
          </>
        ) : (
          <>
            <RefreshCw className="h-4 w-4 mr-2" />
            Test API Connection
          </>
        )}
      </Button>

      {connectionTested && (
        <div className="p-4 rounded-lg bg-success/10 border border-success/20">
          <p className="text-sm text-success">
            <strong>Integration Ready:</strong> Your entity is now connected to the CBL 
            Centralized Trading Hub. You can execute real-time buy/sell transactions.
          </p>
        </div>
      )}
    </div>
  );
}
