# Olympus OM-2 (1975) por modelagem procedural

Pedida pelo Victor em 27/12/2026. É a versão do catálogo (`om2`, a primeira, sem o "n"), com a Zuiko 50 mm f/1.8. No jogo desde o PR 95 (`jogo.mjs` faz as três versões, sem a sapata).

- `modelar.py`: a receita inteira, em milímetros. `gravar.py`: couro, malha de textura e cantos escuros. `fechar.py`: junta tudo no `.glb`. `montar.sh` faz as três e a página, em menos de um minuto.
- `camera_das_fotos.py` e `medir.py`: acham de onde cada foto foi tirada e transformam pontos da foto em milímetros. `ver.py` tira fotos do modelo dos mesmos ângulos, para comparar.
- Fotos de referência: quatro ângulos de uma OM-2 à venda em kamerastore.com e fotos da lente na mesma loja. São só referência e não ficam no repositório.
- Letras e números são geometria (Liberation Sans, licença OFL). O número de série é inventado.
- Versão preta: trocar a cor de `corpo`, `disco` e `gravado` (veja `pagina/pagina.js`). `sapata` é um objeto à parte.
- A posição do botão de soltar a lente e o lado de trás dela foram deduzidos; o resto foi conferido nas fotos.
