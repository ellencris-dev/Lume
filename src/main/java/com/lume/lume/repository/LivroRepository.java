
package com.lume.lume.repository;

import com.lume.lume.model.Livro;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LivroRepository extends JpaRepository<Livro, Long> {

    List<Livro> findByUsuarioId(Long usuarioId);

    java.util.Optional<Livro> findByIdAndUsuarioId(Long id, Long usuarioId);
}
