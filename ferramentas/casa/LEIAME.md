# A casa de Asakusa: textura, vida e luz gravada

- `texturas.py`: baixa e prepara as texturas (Poly Haven, CC0). Quem usa: `jogo/materiais-casa.js`.
- `panos.py`: simula o edredom, a coberta do kotatsu e o cachecol no Blender.
- `gravar.sh`: grava a luz das duas horas (fim de tarde e noite) em `jogo/luz`. Quem usa: `jogo/luz-gravada.js`.
- `ver.js`: fotografa a casa de vários pontos, sem abrir o jogo, e diz triângulos e desenhos por quadro.

**Regra:** a luz vale para a arrumação em que foi gravada. Mudou de lugar, tirou ou incluiu uma peça parada em `apartamento.js`,
`vida-casa.js`, `cozinha-casa.js` ou na lista CASA de `objetos3d.js`, rode `sh ferramentas/casa/gravar.sh`. Sem isso, o console avisa quais
peças ficaram sem luz. A mesa de trabalho, as câmeras da estante e as fotos do mural mudam durante o jogo e não entram na gravação.

Precisa de `pip install bpy pyoidn scipy xatlas pillow numpy` e do Playwright. As lâmpadas de cada hora estão em `gravar-luz.py`.
