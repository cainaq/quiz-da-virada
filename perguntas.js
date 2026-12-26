// Perguntas: [pergunta, certa, errada, errada, errada, nível: 1 fácil, 2 médio, 3 difícil]
const PERGUNTAS=[
['Quantos lados tem um hexágono?','6','5','7','8',1],['Qual é o maior animal do planeta?','Baleia-azul','Elefante','Girafa','Tubarão-baleia',1],
['Qual é o "planeta vermelho"?','Marte','Vênus','Júpiter','Saturno',1],['Como se chama o boneco de neve de Frozen?','Olaf','Sven','Kristoff','Hans',1],
['Quem é o dono do Woody no primeiro Toy Story?','Andy','Sid','Bonnie','Buzz',1],['Quantas patas tem uma aranha?','8','6','10','12',1],
['Quem perdeu o sapatinho de cristal?','Cinderela','Rapunzel','Bela','Branca de Neve',1],['Onde o Bob Esponja mora?','Em um abacaxi','Em uma pedra','Em um navio','Em uma concha',1],
['Como se chama o coelho da Mônica?','Sansão','Bidu','Floquinho','Horácio',1],['Que tipo de peixe é o Nemo?','Peixe-palhaço','Baiacu','Peixe-espada','Tubarão',1],
['De que fruta é feito o vinho?','Uva','Maçã','Morango','Ameixa',1],['Quantos minutos tem uma hora?','60','30','100','24',1],
['Quantos jogadores cada time de futebol põe em campo?','11','9','10','12',1],['Quantos dias tem um ano bissexto?','366','365','364','360',1],
['Qual é a capital da Austrália?','Camberra','Sydney','Melbourne','Perth',3],['Qual é o maior país em território?','Rússia','Canadá','China','Brasil',2],
['Qual é o maior estado do Brasil?','Amazonas','Pará','Minas Gerais','Bahia',2],['Qual foi a primeira capital do Brasil?','Salvador','Rio de Janeiro','Recife','São Paulo',2],
['Machu Picchu fica em qual país?','Peru','Bolívia','Chile','Equador',2],['Qual é a capital do Canadá?','Ottawa','Toronto','Vancouver','Montreal',3],
['Qual é o maior oceano do mundo?','Pacífico','Atlântico','Índico','Ártico',2],['Qual é a moeda do Japão?','Iene','Yuan','Won','Rupia',3],
['Em que ano o Brasil declarou independência?','1822','1500','1808','1889',2],['Em que ano foi proclamada a República no Brasil?','1889','1822','1888','1930',3],
['Quem assinou a Lei Áurea?','Princesa Isabel','Dom Pedro I','Dom Pedro II','Marechal Deodoro',2],['Em que ano caiu o Muro de Berlim?','1989','1979','1985','1995',3],
['Quem foi o primeiro a pisar na Lua?','Neil Armstrong','Yuri Gagarin','Buzz Aldrin','Michael Collins',2],['Qual civilização construiu as pirâmides de Gizé?','Egípcia','Romana','Maia','Grega',2],
['Quem pintou a Mona Lisa?','Leonardo da Vinci','Michelangelo','Van Gogh','Picasso',2],['Quem escreveu Dom Casmurro?','Machado de Assis','José de Alencar','Jorge Amado','Graciliano Ramos',3],
['Qual é a casa de Harry Potter em Hogwarts?','Grifinória','Sonserina','Corvinal','Lufa-Lufa',2],['Quem dirigiu Titanic?','James Cameron','Steven Spielberg','Ridley Scott','George Lucas',3],
['Quem interpreta Dora em Central do Brasil?','Fernanda Montenegro','Fernanda Torres','Marília Pêra','Sônia Braga',3],['De qual banda é "Bohemian Rhapsody"?','Queen','The Beatles','ABBA','Pink Floyd',2],
['Qual filme brasileiro ganhou o Oscar de Melhor Filme Internacional?','Ainda Estou Aqui','Cidade de Deus','Central do Brasil','O Quatrilho',2],['Quem lançou o álbum Thriller?','Michael Jackson','Prince','Madonna','Stevie Wonder',2],
['Quem ganhou a Copa do Mundo de 2022?','Argentina','França','Croácia','Brasil',2],['Em qual país se comem 12 uvas à meia-noite do Ano Novo?','Espanha','Japão','Grécia','Alemanha',3],
['Qual destes países entra primeiro no Ano Novo?','Kiribati','Japão','Portugal','Estados Unidos',3],['Em qual país fica a Torre de Pisa?','Itália','França','Espanha','Grécia',2]
].map(a=>({t:a[0],o:a.slice(1,5),nivel:a[5]}));
