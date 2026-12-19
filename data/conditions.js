// Données originales de conditions.html; valeurs conservées telles quelles.
const T=[['Casablanca',1.2,.838,null,2],['Mohammedia'],['El Jadida',5.9],['Nouaceur'],['Médiouna',null,null,.839],['Benslimane'],['Berrechid'],['Settat',null,null,.507],['Sidi Bennour',null,.68,null,11.7]];
const H=['Territoire','Pauvreté monétaire 2014 (%)','IDH 2014','Développement social rural 2014','Pauvreté multidim. 2024 (%)'];
const RM=['Casablanca-Settat','Maroc'];
const CHART_DATA={
  c1:{labels:['Pauvreté multidimensionnelle','Habitat insalubre urbain*'],series:[{label:'Casablanca-Settat 2024',values:[4.3,7.6]},{label:'Maroc 2024',values:[6.8,3.3]}]},
  c2:{labels:['Région','Urbain','Rural','Maroc'],values:[[6.7,2.8,17.3,11.9],[4.3,2.3,9.9,6.8]]},
  c3:{labels:['Région','Urbain','Rural','Maroc'],series:[{label:'Baisse en points',values:[2.4,.5,7.4,5.1]}]},
  c4:{labels:['Urbain (réseau)','Rural (réseau ou fosse)'],values:[[88,63.6],[93.9,63.3]]},
  c5:{values:[[9.7,5.2],[7.6,3.3]]},
  c6:{values:[[39.6,39.5],[42.4,40.5]],latestYear:'2022'},
  c7:{values:[[2,4.8],[1.6,3.9]],latestYear:'2022'},
  c8:{labels:['Urbain / rural','Interdécile'],values:[[1.9,11.1],[2.1,12.5]],latestYear:'2022'}
};
