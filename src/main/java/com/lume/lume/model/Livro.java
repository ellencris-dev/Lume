
package com.lume.lume.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDate;

@Entity
public class Livro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String titulo;
    private String autor;
    private int totalPaginas;
    private int paginaAtual;
    private String genero;

    @Column(columnDefinition = "LONGTEXT")
    private String capa;

    @Column(columnDefinition = "TEXT")
    private String anotacoes;

    private String fraseFavorita;
    private Integer avaliacao;
    private String reacao;

    private LocalDate dataInicio;
    private LocalDate dataTermino;

    @Enumerated(EnumType.STRING)
    private StatusLeitura status;

    // Usuário dono do livro
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    @JsonIgnore
    private Usuario usuario;

    public Livro() {
    }

    public Livro(String titulo, String autor, int totalPaginas,
                 String genero, String capa) {
        this.titulo = titulo;
        this.autor = autor;
        this.totalPaginas = totalPaginas;
        this.paginaAtual = 0;
        this.genero = genero;
        this.capa = capa;
        this.status = StatusLeitura.QUERO_LER;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }

    public String getAutor() { return autor; }
    public void setAutor(String autor) { this.autor = autor; }

    public int getTotalPaginas() { return totalPaginas; }
    public void setTotalPaginas(int totalPaginas) { this.totalPaginas = totalPaginas; }

    public int getPaginaAtual() { return paginaAtual; }
    public void setPaginaAtual(int paginaAtual) { this.paginaAtual = paginaAtual; }

    public String getGenero() { return genero; }
    public void setGenero(String genero) { this.genero = genero; }

    public String getCapa() { return capa; }
    public void setCapa(String capa) { this.capa = capa; }

    public String getAnotacoes() { return anotacoes; }
    public void setAnotacoes(String anotacoes) { this.anotacoes = anotacoes; }

    public String getFraseFavorita() { return fraseFavorita; }
    public void setFraseFavorita(String fraseFavorita) { this.fraseFavorita = fraseFavorita; }

    public Integer getAvaliacao() { return avaliacao; }
    public void setAvaliacao(Integer avaliacao) { this.avaliacao = avaliacao; }

    public String getReacao() { return reacao; }
    public void setReacao(String reacao) { this.reacao = reacao; }

    public LocalDate getDataInicio() { return dataInicio; }
    public void setDataInicio(LocalDate dataInicio) { this.dataInicio = dataInicio; }

    public LocalDate getDataTermino() { return dataTermino; }
    public void setDataTermino(LocalDate dataTermino) { this.dataTermino = dataTermino; }

    public StatusLeitura getStatus() { return status; }
    public void setStatus(StatusLeitura status) { this.status = status; }

    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }

    public double calcularPorcentagem() {
        if (totalPaginas <= 0) {
            return 0;
        }
        return (double) paginaAtual / totalPaginas * 100;
    }

    public void atualizarProgresso(int novaPagina) {
        if (novaPagina < 0 || novaPagina > totalPaginas) {
            throw new IllegalArgumentException("Página inválida!");
        }

        this.paginaAtual = novaPagina;

        if (novaPagina == 0) {
            this.status = StatusLeitura.QUERO_LER;
        } else if (novaPagina == totalPaginas) {
            this.status = StatusLeitura.CONCLUIDO;

            if (this.dataTermino == null) {
                this.dataTermino = LocalDate.now();
            }
        } else {
            this.status = StatusLeitura.LENDO;

            if (this.dataInicio == null) {
                this.dataInicio = LocalDate.now();
            }
        }
    }
}
