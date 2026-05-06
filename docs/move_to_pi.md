
You are helping migrate another project from a laptop-based workflow to the same Docker-first Pi development model already used successfully for SecureVault AI (SVA). 
refer to ~/secure-vault-ai/

Project name:  
Inventory AI

Target machine:  
Raspberry Pi 5 running Ubuntu/Linux

Target repo location on Pi:  
~/inventory-ai

Primary goal:  
Migrate Inventory AI to a reproducible Docker-first development and verification workflow on Pi, following the same operational principles as SecureVault AI.

Important architecture principles:

- Docker-first development environment
    
- Makefile is the official entry point
    
- Avoid relying on host-installed project tooling
    
- All validation should run through Docker containers
    
- Use repo-external persistent runtime data directories
    
- Keep implementation minimal but correct
    
- Do NOT redesign product logic during migration
    
- Do NOT over-engineer orchestration
    
- Keep docs concise and practical
    

Required outcome:  
Create:

- docker-compose.yml
    
- Makefile
    
- minimal Docker dev setup
    
- runtime documentation
    
- verification workflow
    

Expected workflow commands:

- make up
    
- make down
    
- make verify
    
- make ps
    
- make logs
    
- make test
    
- make build
    
- make lint
    
- make typecheck
    

Migration objectives:

1. Run Inventory AI fully on Pi through Docker
    
2. Preserve ability to continue coding remotely through Tailscale/Cloudflare
    
3. Allow future Codex/Hermes work without host dependency drift
    
4. Support persistent project data outside the repo
    
5. Make the environment reproducible on another machine later
    

Expected runtime philosophy:

- Pi becomes the primary development/runtime host
    
- Browser/UI testing should work through LAN and optionally Cloudflare
    
- Desktop packaging is NOT required right now
    
- Docker is for development/verification consistency, not necessarily final product deployment
    

Persistent host data pattern:  
Use external runtime directories similar to SVA:

- /home/pi/inventory-ai-data/
    

Suggested subfolders:

- postgreSQL/
    
- chroma/ (if semantic/vector search exists)
    
- uploads/
    
- backups/
    

Migration tasks:

1. Inspect the current Inventory AI repo structure
    
2. Identify:
    
    - frontend stack
        
    - backend stack
        
    - database/storage
        
    - AI/vector dependencies
        
    - required ports
        
3. Propose minimal Docker architecture
    
4. Create Docker-first runtime
    
5. Create Makefile workflow
    
6. Add minimal runtime documentation
    
7. Ensure verification can run through Docker
    

Verification expectations:

- avoid depending on host node/python
    
- verification should run through Makefile
    
- deterministic tests preferred
    
- runtime smoke testing can remain manual initially
    

Cloudflare/Tailscale expectations:

- support remote browser testing
    
- do not hardcode localhost browser assumptions
    
- browser-side API inference should support LAN/Cloudflare access patterns if relevant
    

Constraints:

- do not massively refactor app logic
    
- do not add unnecessary services
    
- do not create Kubernetes or production infra
    
- keep first implementation small and practical
    

After analysis:  
Report:

1. proposed architecture
    
2. required services
    
3. ports
    
4. persistent data paths
    
5. Docker strategy
    
6. Makefile strategy
    
7. migration risks
    
8. exact implementation plan before making large changes