This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.



## Instagram Session ID — Contabo IP se kaise banayein

Instagram session ID **Contabo server ke IP se** banani zaroori hai — warna session 5 minute mein expire ho jaati hai (IP mismatch ki wajah se).

### Kyon zaroori hai?

- Session ID tumhare ghar ke IP pe banti hai
- Server Contabo IP (212.47.73.76) se use karta hai
- Instagram alag IP dekh ke session invalidate kar deta hai
- **Fix:** Session Contabo IP se banao → server bhi Contabo IP use karta hai → koi mismatch nahi → session mahino tak chalti hai

---

### Step 1 — SSH Tunnel banao

**PowerShell** mein ye command chalao aur **band mat karo**:

```powershell
ssh -i $env:USERPROFILE\.ssh\contabo -D 8080 -N root@212.47.73.76
```

> Koi output nahi aayegi — ye normal hai. Window minimize karo.

---

### Step 2 — Chrome Contabo IP se open karo

**Naya PowerShell window** mein ye chalao:

```powershell
Start-Process "chrome.exe" "--proxy-server=`"socks5://127.0.0.1:8080`" --proxy-bypass-list=`"<-loopback>`" --user-data-dir=`"C:\Temp\chrome-proxy-contabo`""
```

**Verify karo** — is Chrome mein ye open karo:
```
https://api.ipify.org
```
`212.47.73.76` dikhna chahiye — confirm hai ke Contabo IP chal rahi hai. ✅

---

### Step 3 — Session ID copy karo

Is proxy Chrome window mein:

1. `instagram.com` kholo
2. Instagram account se login karo
3. `F12` dabao → **Application** tab → **Cookies** → `instagram.com`
4. `sessionid` wali row dhundo → **Value** copy karo

> Jitne bhi accounts chahiyein — sab isi Chrome window mein login karo, sab Contabo IP pe banenge.

---

### Step 4 — Admin panel mein add karo

Normal Chrome (proxy ke baghair) mein:

1. `theinstaviewer.com/admin` kholo
2. **Add Account** form mein:
   - **Username** — Instagram username
   - **Session ID** — copy kiya hua value paste karo
   - **Proxy** — khali chhodo
3. **Add account** click karo

---

### Step 5 — SSH Tunnel band karo

Sab accounts add ho jaayein tab pehli PowerShell window band kar do.