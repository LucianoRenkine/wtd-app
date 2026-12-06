package org.example.wtdapp.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

/**
 * Evento especial compartido (Navidad, Año Nuevo, Aniversario, o lo que
 * quieran sumar): se guarda día + mes y se recalcula cada año — mismo
 * patrón que Birthday, pero no es el cumpleaños de una persona, es una
 * fecha especial aparte de las tareas/eventos del calendario normal.
 */
@Entity
@Table(name = "eventos")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Evento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(name = "event_month", nullable = false)
    private Integer month;

    @Column(name = "event_day", nullable = false)
    private Integer day;

    /** Emoji para la marca en el calendario y el saludo. */
    @Column(length = 8)
    private String icon;

    @Column(columnDefinition = "TEXT")
    private String note;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
