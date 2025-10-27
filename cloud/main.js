const Produto = Parse.Object.extend("Produto");
const Brand = Parse.Object.extend("Brand");

Parse.Cloud.define("hello", (request) => {
  const name = request.params.name;
  return("Hello " + name + " from cloud code ");
});

Parse.Cloud.define("create-product", async (request) => {
  
  // usar somente para dar permissão a um admin para criar e modificar produto(usar token)
  if (request.user == null) throw "Usuário não autenticado";

  const stock = request.params.stock;
  if(stock == null || stock > 999) throw "Quantidade inválida";
  if(request.params.brandId == null) throw "Marca inválida";

  const brand = new Brand();
  brand.id = request.params.brandId;

  const produto = new Produto();
  produto.set("Nome", request.params.Nome);
  produto.set("price", request.params.price);
  produto.set("stock", request.params.stock);
  produto.set("brand", brand);
  produto.set("createdBy", request.user);
  produto.set("isSelling", false);
  const savedProduto = await produto.save(null, {useMasterKey: true});
  return savedProduto.id;
});

Parse.Cloud.define("change-price", async (request) => {
  if(request.params.produtoId == null) throw 'Produto inválido';
  if(request.params.price == null) throw 'Preço não informado'

  const produto = new Produto();
  produto.id = request.params.produtoId;
  produto.set("price", request.params.price);
  const savedProduto = await produto.save(null, {useMasterKey: true});
  return savedProduto.get("price");

});

Parse.Cloud.define("delete-product", async (request) => {
  if(request.params.produtoId == null) throw 'Produto inválido';

  const produto = new Produto();
  produto.id = request.params.produtoId;

  await produto.destroy({useMasterKey: true});

  return "produto excluido com sucesso";

});

Parse.Cloud.define("get-product", async (request) =>{
  if(request.params.produtoId == null) throw 'Produto inválido';

  const query = new Parse.Query(Produto);
  query.include("brand");
  const produto = await query.get(request.params.produtoId, {useMasterKey: true});
  const json = produto.toJSON();
  return {
    Nome: json.Nome,
    price: json.price,
    stock: json.stock,
    brandName: json.brand != null ? json.brand.name : null,
  };
});

Parse.Cloud.define("list-products", async (request) =>{
  const page = request.params.page;

  const query = new Parse.Query(Produto);
  //query.equalTo("isSelling", true);
  //query.greaterThanOrEqualTo("price", 1000);
  //query.lessThanOrEqualTo("price", 3000);
  query.equalTo("createdBy", request.user);
  query.descending("stock");
  query.limit(2);
  query.skip(page * 2);
  const produto = await query.find({useMasterKey: true});
  return produto.map(function(p){
    p = p.toJSON();
    return{
      Nome: p.Nome,
      price: p.price,
      stock: p.stock
    }
  })

})

Parse.Cloud.define("sign-up", async (request) => {
  if(request.params.email == null) throw "email inválido";
  if(request.params.password == null) throw "senha inválida";
  if(request.params.name == null) throw "nome inválido";

  const user = new Parse.User();
  user.set("username", request.params.email);
  user.set("email", request.params.email);
  user.set("password", request.params.password);
  user.set("name", request.params.name);
  user.set("city", request.params.city);

  const savedUser = await user.signUp(null, {useMasterKey: true});
  return savedUser;
});

Parse.Cloud.define("get-current-user", async (request) =>{
  return request.user;
});

Parse.Cloud.define("login", async (request) => {
  const user = await Parse.User.logIn(request.params.email, request.params.password);
  return user;
})