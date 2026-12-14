
package com.lume.lume.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.lume.lume.model.Livro;
import com.lume.lume.model.Usuario;
import com.lume.lume.repository.LivroRepository;
import com.lume.lume.repository.UsuarioRepository;

@Service
public class LivroService {

    private final LivroRepository livroRepository;
    private final UsuarioRepository usuarioRepository;

    public LivroService(
            LivroRepository livroRepository,
            UsuarioRepository usuarioRepository) {
        this.livroRepository = livroRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public Livro salvar(Livro livro, Long usuarioId) {

        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        livro.setUsuario(usuario);

        return livroRepository.save(livro);
    }

    public List<Livro> listarTodos(Long usuarioId) {
        return livroRepository.findByUsuarioId(usuarioId);
    }

    public Livro atualizarProgresso(Long id, int novaPagina, Long usuarioId) {

        Livro livro = buscarLivroDoUsuario(id, usuarioId);

        livro.atualizarProgresso(novaPagina);

        return livroRepository.save(livro);
    }

    public Livro atualizarAnotacoes(Long id, String anotacoes, Long usuarioId) {

        Livro livro = buscarLivroDoUsuario(id, usuarioId);

        livro.setAnotacoes(anotacoes);

        return livroRepository.save(livro);
    }

    public void excluirLivro(Long id, Long usuarioId) {

        Livro livro = buscarLivroDoUsuario(id, usuarioId);

        livroRepository.delete(livro);
    }

    private Livro buscarLivroDoUsuario(Long id, Long usuarioId) {

        return livroRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new RuntimeException("Livro não encontrado"));
    }
}
