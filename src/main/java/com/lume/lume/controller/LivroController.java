
package com.lume.lume.controller;

import com.lume.lume.model.Livro;
import com.lume.lume.service.LivroService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/livros")
@CrossOrigin(origins = "*")
public class LivroController {

    private final LivroService livroService;

    public LivroController(LivroService livroService) {
        this.livroService = livroService;
    }

    @PostMapping
    public Livro cadastrar(
            @RequestBody Livro livro,
            @RequestParam Long usuarioId) {

        return livroService.salvar(livro, usuarioId);
    }

    @GetMapping
    public List<Livro> listarTodos(@RequestParam Long usuarioId) {
        return livroService.listarTodos(usuarioId);
    }

    @PutMapping("/{id}/progresso")
    public Livro atualizarProgresso(
            @PathVariable Long id,
            @RequestParam int pagina,
            @RequestParam Long usuarioId) {

        return livroService.atualizarProgresso(id, pagina, usuarioId);
    }

    @PutMapping("/{id}/anotacoes")
    public Livro atualizarAnotacoes(
            @PathVariable Long id,
            @RequestBody String anotacoes,
            @RequestParam Long usuarioId) {

        return livroService.atualizarAnotacoes(id, anotacoes, usuarioId);
    }

    @DeleteMapping("/{id}")
    public void excluirLivro(
            @PathVariable Long id,
            @RequestParam Long usuarioId) {

        livroService.excluirLivro(id, usuarioId);
    }
}
