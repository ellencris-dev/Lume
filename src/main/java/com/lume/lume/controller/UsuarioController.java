
package com.lume.lume.controller;

import com.lume.lume.model.Usuario;
import com.lume.lume.service.UsuarioService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping("/cadastro")
    public Map<String, Object> cadastrar(@RequestBody Usuario usuario) {
        Usuario salvo = usuarioService.cadastrar(usuario);

        Map<String, Object> resposta = new HashMap<>();
        resposta.put("mensagem", "Cadastro realizado com sucesso!");
        resposta.put("id", salvo.getId());
        resposta.put("nome", salvo.getNome());

        return resposta;
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> dados) {
        Usuario usuario = usuarioService.login(
            dados.get("email"),
            dados.get("senha")
        );

        Map<String, Object> resposta = new HashMap<>();
        resposta.put("mensagem", "Login realizado com sucesso!");
        resposta.put("id", usuario.getId());
        resposta.put("nome", usuario.getNome());

        return resposta;
    }
}
