package org.example.wtdapp.service;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.io.InputStream;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;

/**
 * Las novedades viven en resources/changelog.json (la más nueva arriba). Publicar
 * una novedad = agregar una entrada ahí: aparece en la página "Novedades" y se
 * avisa por push una sola vez a cada dispositivo (ver NotificationJob).
 *
 * Se puede cargar con fecha futura (por ejemplo, para que una decoración de
 * temporada se anuncie sola el día que arranca, sin tener que desplegar nada
 * ese día): all() la esconde hasta que esa fecha llegue, así ni la página
 * Novedades ni la campanita la muestran antes de tiempo.
 */
@Service
public class ChangelogService {

    private static final Logger log = LoggerFactory.getLogger(ChangelogService.class);

    @Value("${notifications.zone:America/Argentina/Buenos_Aires}")
    private String zoneId;

    private final JsonMapper json = JsonMapper.builder().build();
    private List<JsonNode> entries = List.of();

    @PostConstruct
    void load() {
        try (InputStream in = new ClassPathResource("changelog.json").getInputStream()) {
            JsonNode root = json.readTree(in);
            List<JsonNode> list = new ArrayList<>();
            root.forEach(list::add);
            entries = list;
        } catch (Exception e) {
            log.warn("No se pudo leer changelog.json: {}", e.getMessage());
        }
    }

    /** Las novedades ya "llegadas" (fecha de hoy o anterior), de la más nueva a la más vieja. */
    public List<JsonNode> all() {
        LocalDate today = LocalDate.now(ZoneId.of(zoneId));
        List<JsonNode> visible = new ArrayList<>();
        for (JsonNode e : entries) {
            JsonNode dateNode = e.path("date");
            if (dateNode.isMissingNode() || dateNode.isNull()) { visible.add(e); continue; }
            try {
                if (!today.isBefore(LocalDate.parse(dateNode.asString()))) visible.add(e);
            } catch (Exception ex) {
                visible.add(e); // fecha con formato raro: no la escondemos por las dudas
            }
        }
        return visible;
    }
}
