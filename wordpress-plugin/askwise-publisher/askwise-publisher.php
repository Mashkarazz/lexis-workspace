<?php
/**
 * Plugin Name: Askwise Publisher
 * Description: Receives approved articles from Askwise and publishes or updates them as WordPress posts.
 * Version: 1.0.0
 * Author: Askwise
 * Requires at least: 5.8
 * Requires PHP: 7.4
 * License: GPLv2 or later
 * Text Domain: askwise-publisher
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ASKWISE_PUBLISHER_VERSION', '1.0.0' );
define( 'ASKWISE_PUBLISHER_OPTION', 'askwise_publisher_token' );

add_action( 'admin_menu', 'askwise_publisher_admin_menu' );
add_action( 'admin_init', 'askwise_publisher_register_settings' );
add_action( 'rest_api_init', 'askwise_publisher_register_routes' );
add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'askwise_publisher_action_links' );

function askwise_publisher_admin_menu() {
	add_options_page(
		'Askwise Publisher',
		'Askwise Publisher',
		'manage_options',
		'askwise-publisher',
		'askwise_publisher_settings_page'
	);
}

function askwise_publisher_action_links( $links ) {
	$url = admin_url( 'options-general.php?page=askwise-publisher' );
	array_unshift( $links, '<a href="' . esc_url( $url ) . '">' . esc_html__( 'Settings', 'askwise-publisher' ) . '</a>' );
	return $links;
}

function askwise_publisher_register_settings() {
	register_setting(
		'askwise_publisher',
		ASKWISE_PUBLISHER_OPTION,
		array(
			'type'              => 'string',
			'sanitize_callback' => 'askwise_publisher_sanitize_token',
			'default'           => '',
		)
	);
}

function askwise_publisher_sanitize_token( $value ) {
	$value = is_string( $value ) ? trim( $value ) : '';
	// Tokens are URL-safe base64 prefixed with aw_. Strip whitespace and
	// anything outside the expected alphabet to avoid copy/paste surprises.
	$value = preg_replace( '/[^A-Za-z0-9_\-]/', '', $value );
	return substr( $value, 0, 128 );
}

function askwise_publisher_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$token = (string) get_option( ASKWISE_PUBLISHER_OPTION, '' );
	?>
	<div class="wrap">
		<h1>Askwise Publisher</h1>
		<p>Плагин принимает одобренные статьи из Askwise и создаёт или обновляет записи WordPress.</p>
		<form method="post" action="options.php">
			<?php settings_fields( 'askwise_publisher' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="askwise_publisher_token">Токен подключения</label></th>
					<td>
						<input type="password" id="askwise_publisher_token" name="<?php echo esc_attr( ASKWISE_PUBLISHER_OPTION ); ?>" value="<?php echo esc_attr( $token ); ?>" class="regular-text code" autocomplete="off" spellcheck="false" />
						<p class="description">Вставьте токен из раздела «Сайт» в личном кабинете Askwise. Токен передаётся в заголовке <code>X-Askwise-Token</code> и проверяется при каждом запросе.</p>
					</td>
				</tr>
				<tr>
					<th scope="row">Адрес REST API</th>
					<td>
						<code><?php echo esc_html( askwise_publisher_rest_url( '/ping' ) ); ?></code>
						<p class="description">Скопируйте адрес сайта в подключение Askwise. Если у сайта не включены «красивые» постоянные ссылки, Askwise всё равно найдёт плагин через <code>?rest_route=</code>.</p>
					</td>
				</tr>
				<tr>
					<th scope="row">Статус</th>
					<td>
						<?php if ( '' === $token ) : ?>
							<strong style="color:#b32d2e;">Токен не задан — подключение из Askwise будет отклонено.</strong>
						<?php else : ?>
							<strong style="color:#007017;">Токен сохранён. Нажмите «Проверить соединение» в Askwise.</strong>
						<?php endif; ?>
					</td>
				</tr>
			</table>
			<?php submit_button( 'Сохранить токен' ); ?>
		</form>
	</div>
	<?php
}

function askwise_publisher_rest_url( $route ) {
	return add_query_arg(
		'rest_route',
		'/askwise/v1' . $route,
		home_url( '/' )
	);
}

function askwise_publisher_register_routes() {
	register_rest_route(
		'askwise/v1',
		'/ping',
		array(
			'methods'             => array( 'GET', 'POST' ),
			'callback'            => 'askwise_publisher_ping',
			'permission_callback' => 'askwise_publisher_authorize',
		)
	);
	register_rest_route(
		'askwise/v1',
		'/publish',
		array(
			'methods'             => 'POST',
			'callback'            => 'askwise_publisher_publish',
			'permission_callback' => 'askwise_publisher_authorize',
		)
	);
}

function askwise_publisher_authorize( $request ) {
	$stored = (string) get_option( ASKWISE_PUBLISHER_OPTION, '' );
	if ( '' === $stored ) {
		return new WP_Error(
			'askwise_not_configured',
			'Askwise Publisher: токен не настроен в WordPress (Настройки → Askwise Publisher).',
			array( 'status' => 503 )
		);
	}
	$provided = (string) $request->get_header( 'x_askwise_token' );
	if ( '' === $provided ) {
		$provided = (string) $request->get_header( 'x-askwise-token' );
	}
	if ( '' === $provided ) {
		$authorization = (string) $request->get_header( 'authorization' );
		if ( 0 === stripos( $authorization, 'Bearer ' ) ) {
			$provided = trim( substr( $authorization, 7 ) );
		}
	}
	if ( '' === $provided || ! hash_equals( $stored, $provided ) ) {
		return new WP_Error(
			'askwise_invalid_token',
			'Askwise Publisher: неверный токен подключения.',
			array( 'status' => 401 )
		);
	}
	return true;
}

function askwise_publisher_ping() {
	return rest_ensure_response(
		array(
			'ok'      => true,
			'plugin'  => 'askwise-publisher',
			'version' => ASKWISE_PUBLISHER_VERSION,
			'site'    => array(
				'name' => get_bloginfo( 'name' ),
				'url'  => home_url( '/' ),
			),
		)
	);
}

function askwise_publisher_publish( $request ) {
	$params = $request->get_json_params();
	if ( ! is_array( $params ) ) {
		$params = json_decode( (string) $request->get_body(), true );
	}
	if ( ! is_array( $params ) ) {
		return new WP_Error( 'askwise_bad_json', 'Тело запроса должно быть корректным JSON.', array( 'status' => 400 ) );
	}
	$doc = isset( $params['doc'] ) && is_array( $params['doc'] ) ? $params['doc'] : null;
	if ( ! $doc || ! isset( $doc['meta'] ) || ! is_array( $doc['meta'] ) || ! isset( $doc['blocks'] ) || ! is_array( $doc['blocks'] ) ) {
		return new WP_Error( 'askwise_bad_document', 'Ожидается материал в формате doc: { meta, blocks }.', array( 'status' => 422 ) );
	}

	$meta  = $doc['meta'];
	$title = askwise_publisher_plain( $meta['h1'] ?? ( $meta['title'] ?? ( $meta['seoTitle'] ?? '' ) ) );
	if ( '' === $title ) {
		return new WP_Error( 'askwise_missing_title', 'В материале отсутствует заголовок.', array( 'status' => 422 ) );
	}
	$slug       = isset( $meta['slug'] ) ? sanitize_title( (string) $meta['slug'] ) : '';
	$request_id = isset( $params['requestId'] ) ? sanitize_text_field( (string) $params['requestId'] ) : '';
	$request_key = isset( $params['idempotencyKey'] ) ? sanitize_text_field( (string) $params['idempotencyKey'] ) : '';
	if ( '' === $request_key ) {
		$request_key = 'askwise:' . $request_id . ':' . $slug;
	}
	$status = 'publish';
	if ( isset( $params['postStatus'] ) && 'draft' === $params['postStatus'] ) {
		$status = 'draft';
	}
	$description = isset( $meta['description'] ) ? sanitize_textarea_field( (string) $meta['description'] ) : '';
	$seo_title   = isset( $meta['seoTitle'] ) ? sanitize_text_field( (string) $meta['seoTitle'] ) : $title;

	$existing_id = 0;
	$found       = get_posts(
		array(
			'post_type'        => 'post',
			'post_status'      => array( 'publish', 'draft', 'pending', 'future', 'private' ),
			'meta_key'         => '_askwise_request_key',
			'meta_value'       => $request_key,
			'numberposts'      => 1,
			'fields'           => 'ids',
			'suppress_filters' => true,
		)
	);
	if ( ! empty( $found ) ) {
		$existing_id = (int) $found[0];
	}

	$content = askwise_publisher_render_blocks( $doc['blocks'] );
	$postarr = array(
		'post_title'   => $title,
		'post_content' => $content,
		'post_excerpt' => $description,
		'post_status'  => $status,
		'post_type'    => 'post',
	);
	if ( '' !== $slug ) {
		$postarr['post_name'] = $slug;
	}

	$author_name = isset( $params['authorName'] ) ? sanitize_text_field( (string) $params['authorName'] ) : '';
	if ( '' !== $author_name && 0 === $existing_id ) {
		$user = get_user_by( 'login', sanitize_user( $author_name, true ) );
		if ( $user ) {
			$postarr['post_author'] = (int) $user->ID;
		}
	}

	// The payload is authenticated with the workspace token and the HTML is
	// rendered from a fixed allowlist of blocks, so keep our markup intact
	// instead of letting kses strip tags for anonymous REST requests.
	kses_remove_filters();
	try {
		if ( $existing_id > 0 ) {
			$postarr['ID'] = $existing_id;
			$result        = wp_update_post( wp_slash( $postarr ), true );
		} else {
			$result = wp_insert_post( wp_slash( $postarr ), true );
		}
	} finally {
		kses_init_filters();
	}

	if ( is_wp_error( $result ) ) {
		return new WP_Error(
			'askwise_save_failed',
			'Не удалось сохранить запись: ' . $result->get_error_message(),
			array( 'status' => 500 )
		);
	}
	$post_id = (int) $result;

	update_post_meta( $post_id, '_askwise_request_key', $request_key );
	if ( '' !== $request_id ) {
		update_post_meta( $post_id, '_askwise_request_id', $request_id );
	}
	update_post_meta( $post_id, '_askwise_seo_title', $seo_title );
	update_post_meta( $post_id, '_askwise_description', $description );
	if ( '' !== $author_name ) {
		update_post_meta( $post_id, '_askwise_author_name', $author_name );
	}
	if ( '' !== $slug ) {
		update_post_meta( $post_id, '_askwise_slug', $slug );
	}

	$category = isset( $params['category'] ) ? sanitize_text_field( (string) $params['category'] ) : '';
	if ( '' !== $category ) {
		$term = term_exists( $category, 'category' );
		if ( ! $term ) {
			$term = wp_insert_term( $category, 'category' );
		}
		if ( ! is_wp_error( $term ) && $term ) {
			$term_id = is_array( $term ) ? (int) $term['term_id'] : (int) $term;
			wp_set_post_categories( $post_id, array( $term_id ), false );
		}
	}

	return rest_ensure_response(
		array(
			'ok'      => true,
			'id'      => $post_id,
			'url'     => get_permalink( $post_id ),
			'slug'    => get_post_field( 'post_name', $post_id ),
			'updated' => $existing_id > 0,
			'status'  => get_post_status( $post_id ),
		)
	);
}

function askwise_publisher_plain( $value ) {
	return is_scalar( $value ) ? trim( wp_strip_all_tags( (string) $value ) ) : '';
}

function askwise_publisher_paragraphs( $text, $class = '' ) {
	$text = is_scalar( $text ) ? (string) $text : '';
	$text = trim( str_replace( array( "\r\n", "\r" ), "\n", $text ) );
	if ( '' === $text ) {
		return '';
	}
	$parts = preg_split( '/\n{2,}/', $text );
	$html  = '';
	foreach ( $parts as $part ) {
		$part = trim( $part );
		if ( '' === $part ) {
			continue;
		}
		$attr = '' !== $class ? ' class="' . esc_attr( $class ) . '"' : '';
		$html .= '<p' . $attr . '>' . nl2br( esc_html( $part ) ) . '</p>';
	}
	return $html;
}

function askwise_publisher_safe_href( $value ) {
	$href = is_scalar( $value ) ? trim( (string) $value ) : '';
	if ( '' === $href ) {
		return '';
	}
	if ( '/' === $href[0] && ( ! isset( $href[1] ) || '/' !== $href[1] ) ) {
		return $href;
	}
	$scheme = strtolower( (string) wp_parse_url( $href, PHP_URL_SCHEME ) );
	if ( in_array( $scheme, array( 'http', 'https', 'mailto' ), true ) ) {
		return $href;
	}
	return '';
}

function askwise_publisher_render_blocks( $blocks ) {
	$html = '';
	foreach ( $blocks as $block ) {
		if ( is_array( $block ) ) {
			$html .= askwise_publisher_render_block( $block );
		}
	}
	return '<div class="aw-article">' . $html . '</div>';
}

function askwise_publisher_heading( $block ) {
	$heading = $block['heading'] ?? ( $block['title'] ?? '' );
	$heading = askwise_publisher_plain( $heading );
	return '' !== $heading ? '<h2>' . esc_html( $heading ) . '</h2>' : '';
}

function askwise_publisher_render_block( $block ) {
	$type    = isset( $block['type'] ) ? sanitize_key( (string) $block['type'] ) : '';
	$text    = $block['text'] ?? '';
	$heading = $block['heading'] ?? ( $block['title'] ?? '' );

	switch ( $type ) {
		case 'lead':
			return askwise_publisher_paragraphs( $text, 'aw-lead' );

		case 'prose':
		case 'section':
			$html = askwise_publisher_heading( $block );
			if ( isset( $block['paragraphs'] ) && is_array( $block['paragraphs'] ) ) {
				foreach ( $block['paragraphs'] as $paragraph ) {
					$html .= askwise_publisher_paragraphs( $paragraph );
				}
			} else {
				$html .= askwise_publisher_paragraphs( $text );
			}
			return $html;

		case 'steps':
			$items = isset( $block['steps'] ) && is_array( $block['steps'] ) ? $block['steps'] : ( isset( $block['items'] ) && is_array( $block['items'] ) ? $block['items'] : array() );
			$html  = askwise_publisher_heading( $block );
			if ( ! $items ) {
				return $html;
			}
			$html .= '<ol class="aw-steps">';
			foreach ( $items as $item ) {
				$item_title = '';
				$item_text  = '';
				if ( is_array( $item ) ) {
					$item_title = askwise_publisher_plain( $item['title'] ?? ( $item['heading'] ?? '' ) );
					$item_text  = is_scalar( $item['text'] ?? '' ) ? (string) ( $item['text'] ?? '' ) : '';
					if ( '' === $item_text && isset( $item['description'] ) && is_scalar( $item['description'] ) ) {
						$item_text = (string) $item['description'];
					}
				} elseif ( is_scalar( $item ) ) {
					$item_text = (string) $item;
				}
				$html .= '<li>';
				if ( '' !== $item_title ) {
					$html .= '<strong>' . esc_html( $item_title ) . '</strong>';
					if ( '' !== $item_text ) {
						$html .= ' — ';
					}
				}
				$html .= '' !== $item_text ? nl2br( esc_html( $item_text ) ) : '';
				$html .= '</li>';
			}
			$html .= '</ol>';
			return $html;

		case 'cards':
			$items = isset( $block['cards'] ) && is_array( $block['cards'] ) ? $block['cards'] : ( isset( $block['items'] ) && is_array( $block['items'] ) ? $block['items'] : array() );
			$html  = askwise_publisher_heading( $block );
			if ( ! $items ) {
				return $html;
			}
			$html .= '<div class="aw-cards">';
			foreach ( $items as $card ) {
				$card_title = is_array( $card ) ? askwise_publisher_plain( $card['title'] ?? ( $card['heading'] ?? '' ) ) : '';
				$card_text  = is_array( $card ) && is_scalar( $card['text'] ?? ( $card['description'] ?? '' ) ) ? (string) ( $card['text'] ?? ( $card['description'] ?? '' ) ) : '';
				$html      .= '<div class="aw-card">';
				if ( '' !== $card_title ) {
					$html .= '<h3>' . esc_html( $card_title ) . '</h3>';
				}
				$html .= askwise_publisher_paragraphs( $card_text );
				$html .= '</div>';
			}
			$html .= '</div>';
			return $html;

		case 'table':
			$head = isset( $block['head'] ) && is_array( $block['head'] ) ? $block['head'] : array();
			$rows = isset( $block['rows'] ) && is_array( $block['rows'] ) ? $block['rows'] : array();
			$html = askwise_publisher_heading( $block );
			if ( ! $head && ! $rows ) {
				return $html;
			}
			$html .= '<div class="aw-table-wrap"><table>';
			if ( $head ) {
				$html .= '<thead><tr>';
				foreach ( $head as $cell ) {
					$html .= '<th>' . esc_html( askwise_publisher_plain( $cell ) ) . '</th>';
				}
				$html .= '</tr></thead>';
			}
			if ( $rows ) {
				$html .= '<tbody>';
				foreach ( $rows as $row ) {
					if ( ! is_array( $row ) ) {
						continue;
					}
					$html .= '<tr>';
					foreach ( $row as $cell ) {
						$html .= '<td>' . esc_html( askwise_publisher_plain( $cell ) ) . '</td>';
					}
					$html .= '</tr>';
				}
				$html .= '</tbody>';
			}
			$html .= '</table></div>';
			return $html;

		case 'callout':
		case 'expert':
		case 'example':
			$html = '<aside class="aw-callout">';
			if ( is_scalar( $heading ) && '' !== trim( (string) $heading ) ) {
				$html .= '<h3>' . esc_html( askwise_publisher_plain( $heading ) ) . '</h3>';
			}
			if ( isset( $block['paragraphs'] ) && is_array( $block['paragraphs'] ) ) {
				foreach ( $block['paragraphs'] as $paragraph ) {
					$html .= askwise_publisher_paragraphs( $paragraph );
				}
			} else {
				$html .= askwise_publisher_paragraphs( $text );
			}
			$html .= '</aside>';
			return $html;

		case 'faq':
			$items = isset( $block['items'] ) && is_array( $block['items'] ) ? $block['items'] : array();
			$html  = askwise_publisher_heading( $block );
			if ( ! $items ) {
				return $html;
			}
			$html .= '<div class="aw-faq">';
			foreach ( $items as $item ) {
				if ( ! is_array( $item ) ) {
					continue;
				}
				$question = askwise_publisher_plain( $item['q'] ?? ( $item['question'] ?? '' ) );
				$answer   = $item['a'] ?? ( $item['answer'] ?? '' );
				$html    .= '<details><summary>' . esc_html( $question ) . '</summary>';
				$html    .= askwise_publisher_paragraphs( $answer );
				$html    .= '</details>';
			}
			$html .= '</div>';
			return $html;

		case 'cta':
			$cta_heading = askwise_publisher_plain( $block['heading'] ?? ( $block['title'] ?? '' ) );
			$primary     = isset( $block['primary'] ) && is_array( $block['primary'] ) ? $block['primary'] : array();
			$html        = '<aside class="aw-cta">';
			if ( '' !== $cta_heading ) {
				$html .= '<h3>' . esc_html( $cta_heading ) . '</h3>';
			}
			$html .= askwise_publisher_paragraphs( $text );
			if ( $primary ) {
				$label = askwise_publisher_plain( $primary['label'] ?? '' );
				$href  = askwise_publisher_safe_href( $primary['href'] ?? '' );
				if ( '' !== $label && '' !== $href ) {
					$html .= '<p><a class="aw-button" href="' . esc_url( $href ) . '">' . esc_html( $label ) . '</a></p>';
				}
			}
			$html .= '</aside>';
			return $html;

		case 'related':
			$items = isset( $block['items'] ) && is_array( $block['items'] ) ? $block['items'] : array();
			$html  = '<div class="aw-related"><h3>' . esc_html( '' !== askwise_publisher_plain( $heading ) ? askwise_publisher_plain( $heading ) : 'Читайте также' ) . '</h3><ul>';
			foreach ( $items as $item ) {
				if ( ! is_array( $item ) ) {
					continue;
				}
				$title = askwise_publisher_plain( $item['title'] ?? ( $item['text'] ?? '' ) );
				$href  = askwise_publisher_safe_href( $item['href'] ?? ( $item['url'] ?? '' ) );
				if ( '' === $title ) {
					continue;
				}
				$html .= '<li>';
				$html .= '' !== $href ? '<a href="' . esc_url( $href ) . '">' . esc_html( $title ) . '</a>' : esc_html( $title );
				$html .= '</li>';
			}
			$html .= '</ul></div>';
			return $html;

		case 'sources':
			$items = isset( $block['items'] ) && is_array( $block['items'] ) ? $block['items'] : array();
			$html  = '<div class="aw-sources"><h3>' . esc_html( '' !== askwise_publisher_plain( $heading ) ? askwise_publisher_plain( $heading ) : 'Источники' ) . '</h3><ol>';
			foreach ( $items as $item ) {
				if ( ! is_array( $item ) ) {
					continue;
				}
				$title = askwise_publisher_plain( $item['title'] ?? ( $item['name'] ?? '' ) );
				$href  = askwise_publisher_safe_href( $item['url'] ?? ( $item['href'] ?? '' ) );
				if ( '' === $title && '' !== $href ) {
					$title = $href;
				}
				if ( '' === $title ) {
					continue;
				}
				$html .= '<li>';
				$html .= '' !== $href ? '<a href="' . esc_url( $href ) . '" rel="nofollow noopener" target="_blank">' . esc_html( $title ) . '</a>' : esc_html( $title );
				$html .= '</li>';
			}
			$html .= '</ol></div>';
			return $html;

		case 'promo':
			$html = '<aside class="aw-promo">';
			if ( is_scalar( $heading ) && '' !== trim( (string) $heading ) ) {
				$html .= '<h3>' . esc_html( askwise_publisher_plain( $heading ) ) . '</h3>';
			}
			$html .= askwise_publisher_paragraphs( $text );
			$html .= '</aside>';
			return $html;

		default:
			$html = askwise_publisher_heading( $block );
			if ( isset( $block['paragraphs'] ) && is_array( $block['paragraphs'] ) ) {
				foreach ( $block['paragraphs'] as $paragraph ) {
					$html .= askwise_publisher_paragraphs( $paragraph );
				}
			} else {
				$html .= askwise_publisher_paragraphs( $text );
			}
			if ( isset( $block['items'] ) && is_array( $block['items'] ) ) {
				$html .= '<ul>';
				foreach ( $block['items'] as $item ) {
					if ( is_scalar( $item ) ) {
						$html .= '<li>' . esc_html( (string) $item ) . '</li>';
					} elseif ( is_array( $item ) ) {
						$item_text = askwise_publisher_plain( $item['text'] ?? ( $item['title'] ?? '' ) );
						if ( '' !== $item_text ) {
							$html .= '<li>' . esc_html( $item_text ) . '</li>';
						}
					}
				}
				$html .= '</ul>';
			}
			return $html;
	}
}
