# Contador de tokens

Simulador didático: cole uma conversa feita no chat e veja quantos tokens ela teria consumido na API do
Claude, quanto custaria e por que conversas longas custam mais. Tudo roda no navegador, sem API e sem
chaves. Spec: [`docs/spec.md`](docs/spec.md).

## Rodar (Windows / PowerShell)

```powershell
npm install
npm run dev
```

Abra `http://localhost:5173` neste computador ou `http://<IP-do-computador>:5173` em outro aparelho da
mesma rede (o endereço aparece na linha "Network" do terminal).

Se outro aparelho não conseguir abrir, libere a porta no firewall (PowerShell **como administrador**,
só para redes privadas):

```powershell
New-NetFirewallRule -DisplayName "contador-tokens (5173)" -Direction Inbound -Protocol TCP -LocalPort 5173 -Action Allow -Profile Private
```

## Testes

```powershell
npm test
```
